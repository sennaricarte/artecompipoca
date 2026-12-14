// Envolve cada <table> do Markdown numa div rolável (`.tabela-wrap`),
// para a tabela não estourar o layout em telas estreitas.
function envolver(no) {
	if (!no.children) return;
	no.children = no.children.map((filho) => {
		if (filho.type === 'element' && filho.tagName === 'table') {
			return {
				type: 'element',
				tagName: 'div',
				properties: { className: ['tabela-wrap'], tabindex: 0 },
				children: [filho],
			};
		}
		envolver(filho);
		return filho;
	});
}

export default function rehypeTabelas() {
	return (arvore) => envolver(arvore);
}
