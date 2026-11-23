'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { getPool } from '@/lib/db';
import { checkRateLimit } from '@/lib/ratelimit';
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from '@/lib/admin-auth';
import { parseProblemId } from '@/lib/problems';
import type { FormState } from '@/app/actions';

function idFrom(formData: FormData): number {
  const id = parseProblemId(String(formData.get('id') ?? ''));
  if (!id) throw new Error('id inválido');
  return id;
}

function refresh(problemId?: number) {
  revalidatePath('/admin');
  revalidatePath('/problemas');
  revalidatePath('/');
  if (problemId) revalidatePath(`/problemas/${problemId}`);
}

export async function adminLogin(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!(await checkRateLimit('admin_login'))) {
    return { status: 'error', message: 'Muitas tentativas. Espere 15 minutos.' };
  }
  if (!checkPassword(String(formData.get('senha') ?? ''))) {
    return { status: 'error', message: 'Senha incorreta.' };
  }
  await startAdminSession();
  revalidatePath('/admin');
  return { status: 'success' };
}

export async function adminLogout(): Promise<void> {
  await endAdminSession();
  revalidatePath('/admin');
}

const publishSchema = z.object({
  titulo: z.string().trim().min(5).max(140),
  texto: z.string().trim().min(20).max(4000),
});

/** Publica (ou atualiza o texto de) um relato. Só funciona se a pessoa autorizou. */
export async function publishReport(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idFrom(formData);
  const { titulo, texto } = publishSchema.parse({
    titulo: String(formData.get('titulo') ?? ''),
    texto: String(formData.get('texto') ?? ''),
  });
  await getPool().query(
    `update problem_reports
        set titulo = $2, texto_publico = $3, publicado_em = coalesce(publicado_em, now()),
            status = case when status = 'descartado' then 'em_analise' else status end
      where id = $1 and autoriza_publicar`,
    [id, titulo, texto],
  );
  refresh(id);
}

export async function unpublishReport(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idFrom(formData);
  await getPool().query('update problem_reports set publicado_em = null where id = $1', [id]);
  refresh(id);
}

const statusSchema = z.enum(['novo', 'em_analise', 'virou_caso', 'descartado']);

export async function setReportStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = idFrom(formData);
  const status = statusSchema.parse(formData.get('status'));
  // Descartar também tira do ar.
  await getPool().query(
    `update problem_reports
        set status = $2, publicado_em = case when $2 = 'descartado' then null else publicado_em end
      where id = $1`,
    [id, status],
  );
  refresh(id);
}

const commentDecision = z.enum(['aprovado', 'rejeitado']);

export async function moderateComment(formData: FormData): Promise<void> {
  await requireAdmin();
  const commentId = idFrom(formData);
  const status = commentDecision.parse(formData.get('decisao'));
  const { rows } = await getPool().query<{ problem_id: string }>(
    'update problem_comments set status = $2 where id = $1 returning problem_id',
    [commentId, status],
  );
  refresh(rows[0] ? Number(rows[0].problem_id) : undefined);
}
