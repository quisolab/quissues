import 'server-only';
import { cache } from 'react';
import { connection } from 'next/server';
import { getPool } from './db';
import { clientIpHash } from './ratelimit';

export type ProblemStatus = 'novo' | 'em_analise' | 'virou_caso' | 'descartado';

export type PublicProblem = {
  id: number;
  titulo: string;
  texto: string;
  ferramenta: string;
  status: ProblemStatus;
  publicadoEm: Date;
  votos: number;
  comentarios: number;
};

export type PublicComment = { id: number; autor: string | null; texto: string; createdAt: Date };

export type ProblemOrder = 'votos' | 'recentes';

// Só aparece o que a pessoa autorizou E a moderação publicou.
const PUBLIC_WHERE = 'p.publicado_em is not null and p.autoriza_publicar';

const PUBLIC_SELECT = `
  select p.id::int as id,
         coalesce(p.titulo, '') as titulo,
         coalesce(p.texto_publico, p.problema) as texto,
         p.ferramenta, p.status, p.publicado_em as "publicadoEm",
         (select count(*)::int from problem_votes v where v.problem_id = p.id) as votos,
         (select count(*)::int from problem_comments c where c.problem_id = p.id and c.status = 'aprovado') as comentarios
    from problem_reports p`;

/** Converte o parâmetro da URL em id válido (ou null). */
export function parseProblemId(raw: string): number | null {
  if (!/^\d{1,12}$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

export async function listPublicProblems(order: ProblemOrder = 'votos', limit = 100): Promise<PublicProblem[]> {
  await connection();
  const orderBy = order === 'recentes' ? 'p.publicado_em desc' : 'votos desc, p.publicado_em desc';
  const { rows } = await getPool().query<PublicProblem>(
    `${PUBLIC_SELECT} where ${PUBLIC_WHERE} order by ${orderBy} limit $1`,
    [limit],
  );
  return rows;
}

export type ProblemDetail = PublicProblem & { voted: boolean };

/**
 * Problema + se o visitante já marcou, em uma consulta só.
 * `cache` evita repetir a consulta entre generateMetadata e a página no mesmo request.
 */
export const getPublicProblem = cache(async (id: number): Promise<ProblemDetail | null> => {
  await connection();
  const hash = await voterHash(id);
  const { rows } = await getPool().query<ProblemDetail>(
    `select q.*, exists(select 1 from problem_votes v where v.problem_id = q.id and v.voter_hash = $2) as voted
       from (${PUBLIC_SELECT} where ${PUBLIC_WHERE} and p.id = $1) q`,
    [id, hash],
  );
  return rows[0] ?? null;
});

export async function isPublicProblem(id: number): Promise<boolean> {
  const { rowCount } = await getPool().query(`select 1 from problem_reports p where ${PUBLIC_WHERE} and p.id = $1`, [id]);
  return (rowCount ?? 0) > 0;
}

export async function listApprovedComments(problemId: number): Promise<PublicComment[]> {
  await connection();
  const { rows } = await getPool().query<PublicComment>(
    `select id::int as id, autor, texto, created_at as "createdAt"
       from problem_comments
      where problem_id = $1 and status = 'aprovado'
      order by created_at asc`,
    [problemId],
  );
  return rows;
}

/** Hash do visitante específico deste problema: não permite cruzar votos entre problemas. */
export function voterHash(problemId: number): Promise<string> {
  return clientIpHash(`vote:${problemId}`);
}

export const STATUS_LABEL: Record<ProblemStatus, string> = {
  novo: 'Aberto',
  em_analise: 'Em análise',
  virou_caso: 'Virou caso',
  descartado: 'Encerrado',
};

export function formatDate(d: Date): string {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'America/Sao_Paulo' }).format(d);
}
