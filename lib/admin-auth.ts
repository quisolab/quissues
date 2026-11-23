import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

// Moderação com uma senha única (ADMIN_PASSWORD). A sessão é um cookie assinado com HMAC
// que expira em 12 horas. Sem ADMIN_PASSWORD, o /admin fica desligado.
//
// Toda página e toda ação de admin chama isAdmin()/requireAdmin() no servidor:
// esconder o botão na tela não protege nada (Caso 03).

const COOKIE = 'quissues_admin';
const MAX_AGE_SECONDS = 12 * 60 * 60;

function secret(): string | null {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd || pwd.length < 12) return null;
  return `${pwd}:${process.env.IP_HASH_SALT ?? ''}`;
}

function sign(payload: string, key: string): string {
  return createHmac('sha256', key).update(payload).digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function adminEnabled(): boolean {
  return secret() !== null;
}

export function checkPassword(candidate: string): boolean {
  const pwd = process.env.ADMIN_PASSWORD;
  if (!pwd || !adminEnabled()) return false;
  // Compara hashes de tamanho fixo para não vazar o tamanho da senha.
  const h = (s: string) => createHmac('sha256', 'quissues-pwd').update(s).digest('hex');
  return safeEqual(h(candidate), h(pwd));
}

export async function startAdminSession(): Promise<void> {
  const key = secret();
  if (!key) return;
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp, key)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function endAdminSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const key = secret();
  if (!key) return false;
  const raw = (await cookies()).get(COOKIE)?.value ?? '';
  const [exp, sig] = raw.split('.');
  if (!exp || !sig || !/^\d+$/.test(exp)) return false;
  if (Number(exp) < Date.now() / 1000) return false;
  return safeEqual(sig, sign(exp, key));
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) throw new Error('Não autorizado');
}
