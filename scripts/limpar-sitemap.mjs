#!/usr/bin/env node
/**
 * Pós-build: remove dos sitemaps em dist/ toda URL cuja página tenha
 * <meta name="robots"> com noindex. Imprime as URLs removidas.
 *
 * Também grava <lastmod> em 100% das URLs mantidas:
 *  - posts: article:modified_time da página (updatedDate ?? pubDate);
 *  - home, /autores/ e /resenhas/ (+ paginação): post publicado mais recente
 *    (geral ou da coleção de resenhas);
 *  - hub de editoria (+ paginação): post publicado mais recente da editoria
 *    (artigos da editoria + resenhas do tipo correspondente);
 *  - página de autor: post publicado mais recente daquele autor;
 *  - institucionais: data da última revisão conhecida, na constante abaixo
 *    (atualizar ao editar a página; nada de "hoje" automático a cada build).
 */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const DIST = join(ROOT, 'dist');

/** Última revisão conhecida das páginas institucionais (sem data no HTML). */
const LASTMOD_INSTITUCIONAIS = {
	'/sobre/': '2026-11-17',
	'/contato/': '2026-11-17',
	'/politica-editorial/': '2026-11-17',
	'/politica-de-privacidade/': '2026-12-14',
};

/** Tipo de resenha → hub de editoria (mesmo mapeamento de src/lib/conteudo.ts). */
const EDITORIA_POR_TIPO = {
	filme: 'cinema',
	serie: 'series',
	hq: 'quadrinhos',
	album: 'musica',
};

/** @param {string} loc */
function htmlDaUrl(loc) {
	const { pathname } = new URL(loc);
	const caminho = decodeURIComponent(pathname);
	return caminho.endsWith('/')
		? join(DIST, caminho, 'index.html')
		: join(DIST, caminho);
}

/** @param {string} html */
function modificadoEm(html) {
	for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
		const tag = m[0];
		if (!/property\s*=\s*["']article:modified_time["']/i.test(tag)) continue;
		const v = tag.match(/content\s*=\s*["']([^"']*)["']/i)?.[1];
		if (v && !Number.isNaN(Date.parse(v))) return new Date(v).toISOString();
	}
	return null;
}

/** @param {string} html */
function temNoindex(html) {
	for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
		const tag = m[0];
		if (!/name\s*=\s*["']robots["']/i.test(tag)) continue;
		const content = tag.match(/content\s*=\s*["']([^"']*)["']/i)?.[1] ?? '';
		if (/noindex/i.test(content)) return true;
	}
	return false;
}

/** @param {string} yaml @param {string} chave */
function campo(yaml, chave) {
	const valor = yaml.match(new RegExp(`^${chave}:[ \t]*(.*)$`, 'm'))?.[1]?.trim();
	if (valor == null || valor === '') return undefined;
	return valor.replace(/^(["'])(.*)\1$/, '$2');
}

/**
 * Datas dos posts publicados, lidas do frontmatter (mesma fonte do gerador
 * de redirects). Devolve os máximos por escopo para o lastmod derivado.
 */
async function datasDosPosts() {
	/** @type {Map<string, number>} */
	const porEditoria = new Map();
	/** @type {Map<string, number>} */
	const porAutor = new Map();
	let geral = 0;
	let resenhas = 0;

	const registrar = (mapa, chave, ms) => {
		if (chave && ms > (mapa.get(chave) ?? 0)) mapa.set(chave, ms);
	};

	for (const colecao of ['artigos', 'resenhas']) {
		const dir = join(ROOT, 'src', 'content', colecao);
		for (const nome of await readdir(dir)) {
			if (!/\.mdx?$/.test(nome)) continue;
			const bruto = await readFile(join(dir, nome), 'utf8');
			const yaml = bruto.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
			if (campo(yaml, 'draft') === 'true') continue;
			const data = campo(yaml, 'updatedDate') ?? campo(yaml, 'pubDate');
			const ms = data ? Date.parse(data) : NaN;
			if (Number.isNaN(ms)) continue;
			if (ms > geral) geral = ms;
			if (colecao === 'resenhas' && ms > resenhas) resenhas = ms;
			const editoria =
				colecao === 'artigos'
					? campo(yaml, 'editoria')
					: EDITORIA_POR_TIPO[campo(yaml, 'tipo') ?? ''];
			registrar(porEditoria, editoria, ms);
			registrar(porAutor, campo(yaml, 'autor'), ms);
		}
	}

	const iso = (ms) => (ms > 0 ? new Date(ms).toISOString() : null);
	return {
		geral: iso(geral),
		resenhas: iso(resenhas),
		porEditoria: new Map([...porEditoria].map(([k, v]) => [k, iso(v)])),
		porAutor: new Map([...porAutor].map(([k, v]) => [k, iso(v)])),
	};
}

/**
 * lastmod derivado para URL sem article:modified_time (hubs, paginação,
 * autores, home, institucionais). Null quando não há base defensável.
 *
 * @param {string} pathname
 * @param {Awaited<ReturnType<typeof datasDosPosts>>} datas
 */
function lastmodDerivado(pathname, datas) {
	if (pathname === '/') return datas.geral;
	if (LASTMOD_INSTITUCIONAIS[pathname]) return LASTMOD_INSTITUCIONAIS[pathname];
	if (pathname === '/autores/') return datas.geral;
	const autor = pathname.match(/^\/autores\/([^/]+)\/$/)?.[1];
	if (autor) return datas.porAutor.get(autor) ?? null;
	if (/^\/resenhas\/(pagina\/\d+\/)?$/.test(pathname)) return datas.resenhas;
	const editoria = pathname.match(
		/^\/(cinema|series|quadrinhos|musica)\/(pagina\/\d+\/)?$/,
	)?.[1];
	if (editoria) return datas.porEditoria.get(editoria) ?? null;
	return null;
}

async function main() {
	const arquivos = (await readdir(DIST)).filter(
		(f) => /^sitemap-.*\.xml$/.test(f) && f !== 'sitemap-index.xml',
	);
	if (arquivos.length === 0) {
		console.warn('limpar-sitemap: nenhum sitemap encontrado em dist/.');
		return;
	}

	const datas = await datasDosPosts();

	/** @type {string[]} */
	const removidas = [];
	/** @type {string[]} */
	const semHtml = [];
	/** @type {string[]} */
	const semLastmod = [];
	let mantidas = 0;
	let comLastmod = 0;

	for (const arquivo of arquivos) {
		const caminho = join(DIST, arquivo);
		const xml = await readFile(caminho, 'utf8');
		const blocos = [...xml.matchAll(/<url>[\s\S]*?<\/url>/g)];
		let novo = xml;
		for (const bloco of blocos) {
			const loc = bloco[0].match(/<loc>([^<]+)<\/loc>/)?.[1];
			if (!loc) continue;
			let html;
			try {
				html = await readFile(htmlDaUrl(loc), 'utf8');
			} catch {
				semHtml.push(loc);
				mantidas++;
				continue;
			}
			if (temNoindex(html)) {
				novo = novo.replace(bloco[0], '');
				removidas.push(loc);
			} else {
				mantidas++;
				if (bloco[0].includes('<lastmod>')) {
					comLastmod++;
					continue;
				}
				const lastmod =
					modificadoEm(html) ??
					lastmodDerivado(decodeURIComponent(new URL(loc).pathname), datas);
				if (lastmod) {
					comLastmod++;
					novo = novo.replace(
						bloco[0],
						bloco[0].replace('</loc>', `</loc><lastmod>${lastmod}</lastmod>`),
					);
				} else {
					semLastmod.push(loc);
				}
			}
		}
		if (novo !== xml) await writeFile(caminho, novo);
	}

	console.log(
		`limpar-sitemap: ${removidas.length} URL(s) noindex removida(s), ${mantidas} mantida(s), ${comLastmod} com lastmod.`,
	);
	for (const url of removidas) console.log(`  - ${url}`);
	if (semHtml.length) {
		console.warn(`limpar-sitemap: ${semHtml.length} URL(s) sem HTML correspondente (mantidas):`);
		for (const url of semHtml) console.warn(`  ? ${url}`);
	}
	if (semLastmod.length) {
		console.warn(`limpar-sitemap: ${semLastmod.length} URL(s) sem lastmod derivável:`);
		for (const url of semLastmod) console.warn(`  ? ${url}`);
	}
}

main().catch((err) => {
	console.error('limpar-sitemap falhou:', err);
	process.exitCode = 1;
});
