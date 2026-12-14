/**
 * 410 (Gone) para o legado WordPress do Arte Com Pipoca.
 *
 * Contexto (auditoria 2026-12-14, GSC): 81,4% do crawl do Google termina em
 * erro 4XX e 85,6% é Googlebot-Image, provavelmente re-tentando URLs antigas
 * de imagem/páginas do WordPress. Hoje esses padrões retornam 403 do firewall
 * da Vercel; 403 convida o Google a voltar depois, enquanto 410 sinaliza
 * remoção definitiva e libera o orçamento de crawl para as páginas reais.
 *
 * Middleware de borda da Vercel (raiz do projeto): roda mesmo com o Astro em
 * output static. O matcher é restrito aos padrões legados abaixo — nenhuma
 * rota atual do site (editorias, resenhas, autores, /rss.xml, /sitemap*,
 * /og/*, /_astro/*) é capturada, então não há latência extra para o site.
 *
 * Atenção operacional: se houver regra de firewall na Vercel negando esses
 * padrões (403), ela pode interceptar antes do middleware. Nesse caso, a
 * regra do firewall precisa ser removida/ajustada para o 410 aparecer.
 */
export const config = {
	matcher: [
		'/wp-admin/:path*',
		'/wp-content/:path*',
		'/wp-includes/:path*',
		'/wp-json/:path*',
		'/index.php/wp-admin/:path*',
		'/index.php/wp-content/:path*',
		'/index.php/wp-includes/:path*',
		'/index.php/wp-json/:path*',
		'/wp-login.php',
		'/wp-cron.php',
		'/wp-signup.php',
		'/wp-activate.php',
		'/wp-trackback.php',
		'/wp-comments-post.php',
		'/wp-links-opml.php',
		'/wp-mail.php',
		'/xmlrpc.php',
	],
};

export default function middleware(): Response {
	return new Response(
		'410 Gone\nEsta página fazia parte da versão antiga do Arte Com Pipoca e foi removida definitivamente.\nVisite https://artecompipoca.net/\n',
		{
			status: 410,
			headers: {
				'content-type': 'text/plain; charset=utf-8',
				'cache-control': 'public, max-age=86400',
				'x-robots-tag': 'noindex',
			},
		},
	);
}
