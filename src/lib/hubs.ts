import { ORGANIZACAO_ID, WEBSITE_ID } from './entidade';
import { site } from '../data/site';

/**
 * Metadados dos hubs (editorias + Resenhas): title/description com
 * intenção de busca e texto de abertura editorial curto.
 * Quadrinhos e Música têm poucos posts — os textos não anunciam
 * volume que não existe.
 */
export interface HubMeta {
	tituloSeo: string;
	descricaoSeo: string;
	abertura: string;
}

export const HUBS: Record<string, HubMeta> = {
	cinema: {
		tituloSeo: 'Cinema: estreias, críticas e listas',
		descricaoSeo:
			'Estreias, críticas, listas e guias de cinema: do lançamento da semana ao clássico que ainda vale a sessão, com opinião assinada.',
		abertura:
			'Estreias, críticas, listas e guias para decidir o próximo filme sem cair em cilada. Do lançamento da semana ao clássico que ainda vale a sessão, a editoria de Cinema mistura serviço — datas, ordens para assistir, onde ver — com opinião assinada de quem realmente assistiu.',
	},
	series: {
		tituloSeo: 'Séries: guias, críticas e streaming',
		descricaoSeo:
			'Guias, críticas e lançamentos de séries na TV e no streaming: o que vale acompanhar sem perder tempo, com opinião assinada.',
		abertura:
			'Temporadas, personagens e narrativas em episódios. Aqui entram guias de streaming, listas do que vale maratonar e críticas de temporadas — para você escolher a próxima série pelo conteúdo, não pelo algoritmo da plataforma.',
	},
	resenhas: {
		tituloSeo: 'Resenhas: críticas de filmes, séries e HQs',
		descricaoSeo:
			'Críticas assinadas de filmes, séries, HQs e álbuns, com contexto, ficha técnica e nota quando couber, para concordar ou discordar.',
		abertura:
			'Críticas e opiniões sobre filmes, séries, HQs e álbuns, sempre assinadas e com ficha técnica quando a obra pede. Nota só quando ela ajuda a decidir — o resto é argumento, contexto e espaço para você discordar da gente.',
	},
	quadrinhos: {
		tituloSeo: 'Quadrinhos: críticas e leituras de HQs',
		descricaoSeo:
			'Críticas e leituras de HQs e graphic novels no Arte Com Pipoca: lançamentos, clássicos dos quadrinhos e o que vale colocar na estante.',
		abertura:
			'HQs, graphic novels e histórias em painéis. A editoria ainda está crescendo, com leituras escolhidas a dedo: lançamentos comentados, clássicos revisitados e recomendações para quem quer entrar — ou voltar — ao universo dos balões.',
	},
	musica: {
		tituloSeo: 'Música: álbuns, trilhas e cinema',
		descricaoSeo:
			'Álbuns, trilhas sonoras e a música que ecoa além da tela: críticas e listas sobre discos, artistas e momentos sonoros que merecem nota.',
		abertura:
			'Álbuns, trilhas e o que ecoa além da tela. A editoria de Música cruza disco e cinema: trilhas que viraram personagem, álbuns que marcaram época e listas para ouvir com a pipoca do lado.',
	},
};

interface ItemHub {
	titulo: string;
	href: string;
}

/** CollectionPage + ItemList do hub (itens da página atual, na ordem da listagem). */
export function hubLd({
	hubId,
	nome,
	descricao,
	pagina,
	totalPaginas: _totalPaginas,
	itens,
	deslocamento,
}: {
	hubId: string;
	nome: string;
	descricao: string;
	pagina: number;
	totalPaginas: number;
	itens: ItemHub[];
	deslocamento: number;
}): Record<string, unknown> {
	const base = site.url.replace(/\/?$/, '/');
	const url =
		pagina > 1 ? `${base}${hubId}/pagina/${pagina}/` : `${base}${hubId}/`;
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		'@id': `${url}#collectionpage`,
		name: pagina > 1 ? `${nome} – Página ${pagina}` : nome,
		description: descricao,
		url,
		isPartOf: { '@id': WEBSITE_ID },
		publisher: { '@id': ORGANIZACAO_ID },
		mainEntity: {
			'@type': 'ItemList',
			itemListOrder: 'https://schema.org/ItemListOrderDescending',
			numberOfItems: itens.length,
			itemListElement: itens.map((item, i) => ({
				'@type': 'ListItem',
				position: deslocamento + i + 1,
				name: item.titulo,
				url: new URL(item.href, base).href,
			})),
		},
	};
}

/** Description única da paginação, sem duplicar a do hub. */
export function descricaoPaginaHub(
	hub: HubMeta,
	pagina: number,
	totalPaginas: number,
): string {
	return `${hub.descricaoSeo} Página ${pagina} de ${totalPaginas}.`;
}
