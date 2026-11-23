import 'server-only';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { getPool } from './db';

export type SubmissionKind = 'waitlist' | 'problem' | 'vote' | 'comment' | 'follow' | 'admin_login';

const LIMITS: Record<SubmissionKind, { max: number; windowMinutes: number }> = {
  waitlist: { max: 5, windowMinutes: 60 },
  problem: { max: 5, windowMinutes: 60 },
  vote: { max: 30, windowMinutes: 60 },
  comment: { max: 5, windowMinutes: 60 },
  follow: { max: 10, windowMinutes: 60 },
  admin_login: { max: 5, windowMinutes: 15 },
};

/** Hash irreversível do IP do visitante (com sal). `scope` gera hashes diferentes por contexto. */
export async function clientIpHash(scope = ''): Promise<string> {
  const h = await headers();
  const forwarded = h.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = forwarded || h.get('x-real-ip') || 'desconhecido';
  const salt = process.env.IP_HASH_SALT || 'quissues-dev-salt';
  return createHash('sha256').update(`${salt}:${scope}:${ip}`).digest('hex');
}

/**
 * Registra a tentativa e diz se ela está dentro do limite.
 * Guarda apenas o hash do IP; registros antigos são limpos aos poucos.
 */
export async function checkRateLimit(kind: SubmissionKind): Promise<boolean> {
  const { max, windowMinutes } = LIMITS[kind];
  const ipHash = await clientIpHash();
  const pool = getPool();

  const { rows } = await pool.query<{ total: string }>(
    `select count(*)::text as total from submission_log
      where ip_hash = $1 and kind = $2 and created_at > now() - make_interval(mins => $3)`,
    [ipHash, kind, windowMinutes],
  );

  if (Number(rows[0]?.total ?? 0) >= max) return false;

  await pool.query('insert into submission_log (ip_hash, kind) values ($1, $2)', [ipHash, kind]);
  // Limpeza oportunista: nada no log precisa durar mais que 1 dia.
  if (Math.random() < 0.05) {
    await pool.query(`delete from submission_log where created_at < now() - interval '1 day'`);
  }
  return true;
}
