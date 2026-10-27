'use server';

import { z } from 'zod';
import { getPool } from '@/lib/db';
import { checkRateLimit } from '@/lib/ratelimit';
import { FERRAMENTAS } from '@/lib/constants';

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
  if (isBot(formData)) return { status: 'success', message: 'Pronto! Você está na lista.' };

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
    return { status: 'success', message: 'Pronto! Você está na lista. Vamos avisar quando sair caso novo.' };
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
      message: email
        ? 'Recebemos o seu relato. Se ele virar caso, avisamos no seu e-mail.'
        : 'Recebemos o seu relato. Obrigado por contribuir!',
    };
  } catch (err) {
    console.error('[problem]', err);
    return { status: 'error', message: GENERIC_ERROR };
  }
}
