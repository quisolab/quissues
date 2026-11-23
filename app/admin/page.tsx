import type { Metadata } from 'next';
import { connection } from 'next/server';
import { getPool } from '@/lib/db';
import { adminEnabled, isAdmin } from '@/lib/admin-auth';
import { STATUS_LABEL, formatDate, type ProblemStatus } from '@/lib/problems';
import { Brand } from '../components/SiteChrome';
import { LoginForm } from './LoginForm';
import { adminLogout, moderateComment, publishReport, setReportStatus, unpublishReport } from './actions';

export const metadata: Metadata = {
  title: 'Moderação — Quissues',
  robots: { index: false, follow: false },
};

type Report = {
  id: number;
  ferramenta: string;
  problema: string;
  titulo: string | null;
  texto_publico: string | null;
  email: string | null;
  autoriza_publicar: boolean;
  status: ProblemStatus;
  publicado_em: Date | null;
  created_at: Date;
  votos: number;
  seguidores: string[];
};

type RecentComment = {
  id: number;
  problem_id: number;
  titulo: string | null;
  autor: string | null;
  texto: string;
  status: 'pendente' | 'aprovado';
  created_at: Date;
};

async function loadData() {
  await connection();
  const pool = getPool();
  const reportSelect = `
    select r.id::int as id, r.ferramenta, r.problema, r.titulo, r.texto_publico, r.email, r.autoriza_publicar,
           r.status, r.publicado_em, r.created_at,
           (select count(*)::int from problem_votes v where v.problem_id = r.id) as votos,
           coalesce((select array_agg(f.email order by f.created_at) from problem_follows f where f.problem_id = r.id), '{}') as seguidores
      from problem_reports r`;
  const [pending, published, comments] = await Promise.all([
    pool.query<Report>(`${reportSelect} where r.publicado_em is null and r.status in ('novo', 'em_analise') order by r.created_at desc limit 200`),
    pool.query<Report>(`${reportSelect} where r.publicado_em is not null order by r.publicado_em desc limit 200`),
    pool.query<RecentComment>(
      `select c.id::int as id, c.problem_id::int as problem_id, r.titulo, c.autor, c.texto, c.status, c.created_at
         from problem_comments c join problem_reports r on r.id = c.problem_id
        where c.status in ('pendente', 'aprovado') order by c.created_at desc limit 100`,
    ),
  ]);
  return { pending: pending.rows, published: published.rows, comments: comments.rows };
}

const STATUS_OPTIONS: ProblemStatus[] = ['novo', 'em_analise', 'virou_caso', 'descartado'];

function StatusForm({ r }: { r: Report }) {
  return (
    <form action={setReportStatus} className="admin__inline">
      <input type="hidden" name="id" value={r.id} />
      <label className="sr-only" htmlFor={`status-${r.id}`}>
        Status
      </label>
      <select id={`status-${r.id}`} name="status" defaultValue={r.status}>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
      <button type="submit" className="btn btn--ghost-ink btn--sm">
        Mudar status
      </button>
    </form>
  );
}

function PublishForm({ r, label }: { r: Report; label: string }) {
  return (
    <form action={publishReport} className="admin__publish">
      <input type="hidden" name="id" value={r.id} />
      <div className="field">
        <label htmlFor={`titulo-${r.id}`}>Título público</label>
        <input id={`titulo-${r.id}`} name="titulo" type="text" required minLength={5} maxLength={140} defaultValue={r.titulo ?? ''} />
      </div>
      <div className="field">
        <label htmlFor={`texto-${r.id}`}>Texto público (tire nomes, URLs, chaves e dados do app)</label>
        <textarea id={`texto-${r.id}`} name="texto" rows={5} required minLength={20} maxLength={4000} defaultValue={r.texto_publico ?? r.problema} />
      </div>
      <button type="submit" className="btn btn--ink btn--sm">
        {label}
      </button>
    </form>
  );
}

export default async function Admin() {
  if (!adminEnabled()) {
    return (
      <main className="prose">
        <h1>Moderação desligada</h1>
        <p>Defina a variável ADMIN_PASSWORD (12 caracteres ou mais) para ativar.</p>
      </main>
    );
  }

  if (!(await isAdmin())) {
    return (
      <main className="admin admin--login">
        <Brand />
        <LoginForm />
      </main>
    );
  }

  const { pending, published, comments } = await loadData();

  return (
    <main className="admin">
      <header className="admin__head">
        <Brand />
        <form action={adminLogout}>
          <button type="submit" className="btn btn--ghost-ink btn--sm">
            Sair
          </button>
        </form>
      </header>

      <section aria-labelledby="pend-t">
        <h1 id="pend-t">Relatos para revisar ({pending.length})</h1>
        {pending.length === 0 && <p className="admin__empty">Nada pendente.</p>}
        {pending.map((r) => (
          <article key={r.id} className="admin__card">
            <p className="admin__meta">
              #{r.id} · {r.ferramenta} · {formatDate(r.created_at)} · {STATUS_LABEL[r.status]}
              {r.email && <> · {r.email}</>}
            </p>
            <blockquote className="admin__original">{r.problema}</blockquote>
            {r.autoriza_publicar ? (
              <PublishForm r={r} label="Publicar" />
            ) : (
              <p className="admin__warn">A pessoa não autorizou publicar. Dá para usar como base de caso, mas não aparece no site.</p>
            )}
            <StatusForm r={r} />
          </article>
        ))}
      </section>

      <section aria-labelledby="com-t">
        <h2 id="com-t">Comentários recentes ({comments.length})</h2>
        <p className="admin__meta">Comentários saem publicados na hora. Remova os que expõem dados ou são spam.</p>
        {comments.length === 0 && <p className="admin__empty">Nenhum comentário ainda.</p>}
        {comments.map((c) => (
          <article key={c.id} className="admin__card">
            <p className="admin__meta">
              Em <a href={`/problemas/${c.problem_id}`}>#{c.problem_id} {c.titulo}</a> · {c.autor || 'Anônimo'} ·{' '}
              {formatDate(c.created_at)}
              {c.status === 'pendente' && <> · pendente</>}
            </p>
            <blockquote className="admin__original">{c.texto}</blockquote>
            <div className="admin__inline">
              {c.status === 'pendente' && (
                <form action={moderateComment}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="decisao" value="aprovado" />
                  <button type="submit" className="btn btn--ink btn--sm">
                    Publicar
                  </button>
                </form>
              )}
              <form action={moderateComment}>
                <input type="hidden" name="id" value={c.id} />
                <input type="hidden" name="decisao" value="rejeitado" />
                <button type="submit" className="btn btn--ghost-ink btn--sm">
                  Remover
                </button>
              </form>
            </div>
          </article>
        ))}
      </section>

      <section aria-labelledby="pub-t">
        <h2 id="pub-t">Publicados ({published.length})</h2>
        {published.map((r) => (
          <details key={r.id} className="admin__card">
            <summary>
              <a href={`/problemas/${r.id}`}>#{r.id}</a> {r.titulo} · {STATUS_LABEL[r.status]} · {r.votos} votos ·{' '}
              {r.seguidores.length} seguindo
            </summary>
            <PublishForm r={r} label="Salvar texto" />
            <div className="admin__inline">
              <StatusForm r={r} />
              <form action={unpublishReport}>
                <input type="hidden" name="id" value={r.id} />
                <button type="submit" className="btn btn--ghost-ink btn--sm">
                  Tirar do ar
                </button>
              </form>
            </div>
            {r.seguidores.length > 0 && (
              <p className="admin__followers">
                Avisar quando virar caso: <span>{r.seguidores.join(', ')}</span>
              </p>
            )}
          </details>
        ))}
      </section>
    </main>
  );
}
