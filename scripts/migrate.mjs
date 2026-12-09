// Aplica db/schema.sql (idempotente). Roda antes do `next start`.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import pg from 'pg';

// Local: `node` não lê .env sozinho. Carrega .env.local/.env do mesmo jeito que o Next.
// No Railway a variável já vem do ambiente e nada é carregado.
if (!process.env.DATABASE_URL) {
  const { default: nextEnv } = await import('@next/env');
  nextEnv.loadEnvConfig(process.cwd(), true);
}

const url = process.env.DATABASE_URL;

if (!url) {
  console.warn('[migrate] DATABASE_URL não definido — pulando migração. Os formulários não vão funcionar.');
  process.exit(0);
}

const dir = path.dirname(fileURLToPath(import.meta.url));
const sql = await readFile(path.join(dir, '..', 'db', 'schema.sql'), 'utf8');

const client = new pg.Client({
  connectionString: url,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined,
});

try {
  await client.connect();
  await client.query(sql);
  console.log('[migrate] esquema aplicado.');
} catch (err) {
  console.error('[migrate] falhou:', err.message);
  process.exit(1);
} finally {
  await client.end().catch(() => {});
}
