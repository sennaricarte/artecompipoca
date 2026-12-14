/**
 * ID do Google Tag Manager, vindo da variável de ambiente PUBLIC_GTM_ID
 * (configurada na Vercel). Sem variável válida, o site não carrega nenhum
 * script de terceiro, não mostra banner de consentimento e não usa cookies
 * de medição — exatamente o comportamento atual.
 *
 * A validação é estrita (trim + formato do ID do contêiner) para placeholder,
 * valor vazio ou texto colado errado nunca virarem script em produção.
 */
const bruto: unknown = import.meta.env.PUBLIC_GTM_ID;

export const gtmId: string | null =
	typeof bruto === 'string' && /^GTM-[A-Z0-9]{5,10}$/.test(bruto.trim())
		? bruto.trim()
		: null;
