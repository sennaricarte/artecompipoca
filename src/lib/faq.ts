/**
 * FAQPage a partir da mesma fonte do FAQ visível: a seção
 * "## Perguntas frequentes" do corpo markdown do post.
 * Formatos aceitos (os dois já usados no acervo):
 *   ### Pergunta?  \n\n  Resposta.
 *   **Pergunta?**  \n  Resposta.   (ou resposta na mesma linha)
 * Sem seção detectável, retorna null — nada é inventado.
 */

function limparMarkdown(texto: string): string {
	return texto
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
		.replace(/\*\*([^*]+)\*\*/g, '$1')
		.replace(/\*([^*]+)\*/g, '$1')
		.replace(/`([^`]+)`/g, '$1')
		.replace(/\s+/g, ' ')
		.trim();
}

export interface PerguntaFaq {
	pergunta: string;
	resposta: string;
}

export function extrairFaq(corpo: string | undefined): PerguntaFaq[] {
	if (!corpo) return [];
	const secao = corpo.match(
		/^##\s+Perguntas frequentes\s*$([\s\S]*?)(?=^##\s+|(?![\s\S]))/m,
	);
	if (!secao) return [];

	const perguntas: PerguntaFaq[] = [];
	const blocos = secao[1].split(/\n(?=###\s+|\*\*[^*]+\?\*\*)/);

	for (const bloco of blocos) {
		const texto = bloco.trim();
		if (!texto) continue;

		const titulo = texto.match(/^###\s+(.+?)\s*\n+([\s\S]+)$/);
		const negrito = texto.match(/^\*\*([^*]+\?)\*\*\s*\n?([\s\S]+)$/);
		const match = titulo ?? negrito;
		if (!match) continue;

		const pergunta = limparMarkdown(match[1]);
		const resposta = limparMarkdown(match[2]);
		if (pergunta && resposta) perguntas.push({ pergunta, resposta });
	}

	return perguntas;
}

export function faqLd(
	corpo: string | undefined,
): Record<string, unknown> | null {
	const perguntas = extrairFaq(corpo);
	if (perguntas.length === 0) return null;
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: perguntas.map(({ pergunta, resposta }) => ({
			'@type': 'Question',
			name: pergunta,
			acceptedAnswer: {
				'@type': 'Answer',
				text: resposta,
			},
		})),
	};
}
