import { site } from '../data/site';

/**
 * Entidades estáveis do site (schema.org).
 * Um único @id por entidade, referenciado em home, posts e autores,
 * para o buscador ligar Organization ↔ WebSite ↔ autores ↔ Redação.
 */

const base = site.url.replace(/\/?$/, '/');

export const ORGANIZACAO_ID = `${base}#organization`;
export const WEBSITE_ID = `${base}#website`;
export const REDACAO_ID = `${base}autores/redacao/#organization`;

export function autorUrl(autorId: string): string {
	return `${base}autores/${autorId}/`;
}

export function autorEntidadeId(autorId: string): string {
	return autorId === 'redacao'
		? REDACAO_ID
		: `${autorUrl(autorId)}#person`;
}

interface AutorEntidade {
	id: string;
	nome: string;
	bio?: string;
	foto?: string;
	sameAs?: string[];
}

/**
 * Autor como entidade schema.org.
 * Redação é assinatura coletiva: Organization, nunca Person.
 * sameAs só entra quando houver link real cadastrado em autores.json.
 */
export function autorLd(autor: AutorEntidade): Record<string, unknown> {
	if (autor.id === 'redacao') {
		const redacao: Record<string, unknown> = {
			'@type': 'Organization',
			'@id': REDACAO_ID,
			name: autor.nome,
			url: autorUrl(autor.id),
			parentOrganization: { '@id': ORGANIZACAO_ID },
		};
		if (autor.bio) redacao.description = autor.bio;
		return redacao;
	}

	const person: Record<string, unknown> = {
		'@type': 'Person',
		'@id': autorEntidadeId(autor.id),
		name: autor.nome,
		url: autorUrl(autor.id),
		worksFor: { '@id': ORGANIZACAO_ID },
	};
	if (autor.bio) person.description = autor.bio;
	if (autor.foto) person.image = new URL(autor.foto, base).href;
	if (autor.sameAs?.length) person.sameAs = autor.sameAs;
	return person;
}

/** Publisher dos posts: mesma Organization da home, pelo @id. */
export function publisherLd(): Record<string, unknown> {
	return {
		'@type': 'Organization',
		'@id': ORGANIZACAO_ID,
		name: site.nome,
		url: base,
		logo: new URL('/logo-arte-com-pipoca.png', base).href,
	};
}

/** Organization completa (home). Logo raster existente; não há asset menor no repo. */
export function organizacaoLd(): Record<string, unknown> {
	return {
		'@type': 'Organization',
		'@id': ORGANIZACAO_ID,
		name: site.nome,
		url: base,
		logo: new URL('/logo-arte-com-pipoca.png', base).href,
		sameAs: [site.instagram, site.facebook],
		publishingPrinciples: `${base}politica-editorial/`,
		founder: {
			'@type': 'Person',
			'@id': autorEntidadeId('senna-ricarte'),
			name: 'Senna Ricarte',
			url: autorUrl('senna-ricarte'),
		},
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'customer support',
			telephone: '+55-11-96148-5763',
			email: site.emailContato,
			availableLanguage: 'Portuguese',
		},
	};
}

export function websiteLd(): Record<string, unknown> {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		name: site.nome,
		url: base,
		publisher: { '@id': ORGANIZACAO_ID },
		potentialAction: {
			'@type': 'SearchAction',
			target: {
				'@type': 'EntryPoint',
				urlTemplate: `${base}busca/?q={search_term_string}`,
			},
			'query-input': 'required name=search_term_string',
		},
	};
}
