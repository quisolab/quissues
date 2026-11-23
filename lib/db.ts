import 'server-only';
import { Pool } from 'pg';

declare global {
  // Reaproveita o pool entre recargas no modo de desenvolvimento.
  var __quissuesPool: Pool | undefined;
}

export function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL não definido');

  if (!globalThis.__quissuesPool) {
    globalThis.__quissuesPool = new Pool({
      connectionString: url,
      max: Number(process.env.DATABASE_POOL_MAX) || 5,
      // Banco fora do ar: falha em 5 s com uma mensagem, em vez de deixar a página pendurada.
      connectionTimeoutMillis: 5000,
      query_timeout: 15000,
      ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalThis.__quissuesPool;
}
