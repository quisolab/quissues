// Fonte única dos casos completos. O destaque do topo da home e a faixa "Casos completos" leem daqui:
// mudou o status de um caso, muda nos dois lugares.

export type CaseStatus = 'em_producao' | 'publicado';

export type CaseSummary = {
  num: string;
  /** Título curto, usado na faixa de casos. */
  title: string;
  status: CaseStatus;
};

export const CASE_STATUS_LABEL: Record<CaseStatus, string> = {
  em_producao: 'Em produção',
  publicado: 'Publicado',
};

// Nenhum caso tem página publicada no site ainda: todos seguem "em produção".
export const CASES: CaseSummary[] = [
  { num: '01', title: 'Banco aberto: RLS desativada no Supabase', status: 'em_producao' },
  { num: '02', title: 'Cliente A vê dados do cliente B trocando o ID na URL', status: 'em_producao' },
  { num: '03', title: 'Rota de admin protegida só na tela', status: 'em_producao' },
  { num: '04', title: 'Virar admin editando o token', status: 'em_producao' },
  { num: '05', title: 'Senha legível no banco e sessão que nunca expira', status: 'em_producao' },
  { num: '06', title: 'Chave da OpenAI ou da Anthropic exposta no navegador', status: 'em_producao' },
];

export function getCase(num: string): CaseSummary {
  const c = CASES.find((x) => x.num === num);
  if (!c) throw new Error(`Caso #${num} não existe em lib/cases.ts`);
  return c;
}
