'use server';

import { z } from 'zod';
import { getPool } from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { checkRateLimit } from '@/lib/ratelimit';
import { FERRAMENTAS } from '@/lib/constants';
import { isPublicProblem, parseProblemId, voterHash } from '@/lib/problems';

export type FormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string>;
};

const waitlistSchema = z.object({
  email: z.email({ error: 'Informe um e-mail válido.' }).max(254),
  perfil: z.enum(['vibe_coder', 'dev'], { error: 'Escolha uma opção.' }),
});

const problemSchema = z.object({
  ferramenta: z.enum(FERRAMENTAS, { error: 'Escolha a ferramenta.' }),
  problema: z
    .string()
    .trim()
    .min(20, { error: 'Conte um pouco mais (pelo menos 20 caracteres).' })
    .max(4000, { error: 'Use no máximo 4.000 caracteres.' }),
  email: z.union([z.literal(''), z.email({ error: 'Informe um e-mail válido.' }).max(254)]),
  autoriza: z.boolean(),
});

function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

// Campo invisível: pessoas não preenchem, robôs simples sim.
function isBot(formData: FormData): boolean {
  return String(formData.get('website') ?? '').length > 0;
}

const GENERIC_ERROR = 'Não foi possível enviar agora. Tente de novo em alguns minutos.';
const RATE_LIMITED = 'Muitos envios em pouco tempo. Tente de novo mais tarde.';

export async function joinWaitlist(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: 'success', message: 'Pronto! Vamos avisar quando sair caso novo.' };

  const parsed = waitlistSchema.safeParse({
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    perfil: formData.get('perfil'),
  });
  if (!parsed.success) return { status: 'error', fieldErrors: fieldErrors(parsed.error) };

  try {
    if (!(await checkRateLimit('waitlist'))) return { status: 'error', message: RATE_LIMITED };
    await getPool().query(
      `insert into waitlist (email, perfil) values ($1, $2)
       on conflict (lower(email)) do nothing`,
      [parsed.data.email, parsed.data.perfil],
    );
    // Mesma resposta para e-mail novo ou repetido: não revela quem já está na lista.
    return { status: 'success', message: 'Pronto! Vamos avisar no seu e-mail quando sair caso novo.' };
  } catch (err) {
    console.error('[waitlist]', err);
    return { status: 'error', message: GENERIC_ERROR };
  }
}

export async function reportProblem(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: 'success', message: 'Recebemos o seu relato. Obrigado!' };

  const parsed = problemSchema.safeParse({
    ferramenta: formData.get('ferramenta'),
    problema: String(formData.get('problema') ?? ''),
    email: String(formData.get('email') ?? '').trim().toLowerCase(),
    autoriza: formData.get('autoriza') === 'on',
  });
  if (!parsed.success) return { status: 'error', fieldErrors: fieldErrors(parsed.error) };

  try {
    if (!(await checkRateLimit('problem'))) return { status: 'error', message: RATE_LIMITED };
    const { ferramenta, problema, email, autoriza } = parsed.data;
    await getPool().query(
      `insert into problem_reports (ferramenta, problema, email, autoriza_publicar)
       values ($1, $2, $3, $4)`,
      [ferramenta, problema, email || null, autoriza],
    );
    return {
      status: 'success',
      message: autoriza
        ? 'Recebemos o seu relato. Depois de revisado, ele aparece em Problemas para outras pessoas.'
        : email
          ? 'Recebemos o seu relato. Se ele virar caso, avisamos no seu e-mail.'
          : 'Recebemos o seu relato. Obrigado por contribuir!',
    };
  } catch (err) {
    console.error('[problem]', err);
    return { status: 'error', message: GENERIC_ERROR };
  }
}

// ---------- Interação com problemas publicados ----------

const commentSchema = z.object({
  autor: z.string().trim().max(60, { error: 'Use no máximo 60 caracteres.' }),
  texto: z
    .string()
    .trim()
    .min(10, { error: 'Escreva pelo menos 10 caracteres.' })
    .max(2000, { error: 'Use no máximo 2.000 caracteres.' }),
});

const followSchema = z.object({
  email: z.email({ error: 'Informe um e-mail válido.' }).max(254),
});

async function publicProblemFrom(formData: FormData): Promise<number | null> {
  const id = parseProblemId(String(formData.get('problemId') ?? ''));
  if (!id || !(await isPublicProblem(id))) return null;
  return id;
}

export async function voteProblem(_prev: FormState, formData: FormData): Promise<FormState> {
  try {
    const id = await publicProblemFrom(formData);
    if (!id) return { status: 'error', message: 'Problema não encontrado.' };
    if (!(await checkRateLimit('vote'))) return { status: 'error', message: RATE_LIMITED };
    await getPool().query(
      'insert into problem_votes (problem_id, voter_hash) values ($1, $2) on conflict do nothing',
      [id, await voterHash(id)],
    );
    revalidatePath(`/problemas/${id}`);
    revalidatePath('/problemas');
    return { status: 'success' };
  } catch (err) {
    console.error('[vote]', err);
    return { status: 'error', message: GENERIC_ERROR };
  }
}

export async function commentProblem(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: 'success', message: 'Recebemos o seu comentário.' };

  const parsed = commentSchema.safeParse({
    autor: String(formData.get('autor') ?? ''),
    texto: String(formData.get('texto') ?? ''),
  });
  if (!parsed.success) return { status: 'error', fieldErrors: fieldErrors(parsed.error) };

  try {
    const id = await publicProblemFrom(formData);
    if (!id) return { status: 'error', message: 'Problema não encontrado.' };
    if (!(await checkRateLimit('comment'))) return { status: 'error', message: RATE_LIMITED };
    await getPool().query('insert into problem_comments (problem_id, autor, texto) values ($1, $2, $3)', [
      id,
      parsed.data.autor || null,
      parsed.data.texto,
    ]);
    return {
      status: 'success',
      message: 'Recebemos o seu comentário. Ele aparece aqui depois de revisado, normalmente em até um dia útil.',
    };
  } catch (err) {
    console.error('[comment]', err);
    return { status: 'error', message: GENERIC_ERROR };
  }
}

export async function followProblem(_prev: FormState, formData: FormData): Promise<FormState> {
  if (isBot(formData)) return { status: 'success', message: 'Pronto! Avisamos quando virar caso.' };

  const parsed = followSchema.safeParse({ email: String(formData.get('email') ?? '').trim().toLowerCase() });
  if (!parsed.success) return { status: 'error', fieldErrors: fieldErrors(parsed.error) };

  try {
    const id = await publicProblemFrom(formData);
    if (!id) return { status: 'error', message: 'Problema não encontrado.' };
    if (!(await checkRateLimit('follow'))) return { status: 'error', message: RATE_LIMITED };
    await getPool().query(
      'insert into problem_follows (problem_id, email) values ($1, $2) on conflict do nothing',
      [id, parsed.data.email],
    );
    return { status: 'success', message: 'Pronto! Avisamos no seu e-mail quando este problema virar caso.' };
  } catch (err) {
    console.error('[follow]', err);
    return { status: 'error', message: GENERIC_ERROR };
  }
}
