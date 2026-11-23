import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav, Footer } from '../../components/SiteChrome';
import { VoteButton, CommentForm, FollowForm } from '../../components/ProblemInteractions';
import {
  STATUS_LABEL,
  formatDate,
  getPublicProblem,
  listApprovedComments,
  parseProblemId,
} from '@/lib/problems';

type Props = { params: Promise<{ id: string }> };

async function load(params: Props['params']) {
  const id = parseProblemId((await params).id);
  if (!id) notFound();
  const problem = await getPublicProblem(id);
  if (!problem) notFound();
  return problem;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await load(params);
  const title = p.titulo || `Problema #${p.id}`;
  return {
    title: `${title} — Quissues`,
    description: p.texto.replace(/\s+/g, ' ').slice(0, 160),
    alternates: { canonical: `/problemas/${p.id}` },
  };
}

export default async function Problema({ params }: Props) {
  const id = parseProblemId((await params).id);
  if (!id) notFound();
  // Problema e comentários em paralelo: menos idas ao banco por página.
  const [p, comments] = await Promise.all([getPublicProblem(id), listApprovedComments(id)]);
  if (!p) notFound();

  return (
    <>
      <Nav />
      <main>
        <article className="section problem" aria-labelledby="problema-t">
          <div className="container problem__inner">
            <Link href="/problemas" className="problem__back">
              ← Todos os problemas
            </Link>
            <div className="case__meta">
              <span className="case__num">#{p.id}</span>
              <span className="badge badge--outline">{p.ferramenta}</span>
              <span className={`badge ${p.status === 'virou_caso' ? 'badge--ok' : 'badge--ink'}`}>
                {STATUS_LABEL[p.status]}
              </span>
              <span className="problem__date">Publicado em {formatDate(p.publicadoEm)}</span>
            </div>
            <h1 className="problem__title" id="problema-t">
              {p.titulo || `Problema #${p.id}`}
            </h1>
            <div className="problem__body">
              <p className="problem__label">Relato</p>
              {p.texto.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <VoteButton problemId={p.id} votes={p.votos} voted={p.voted} />

            <section className="comments" aria-labelledby="comentarios-t">
              <h2 id="comentarios-t">
                {comments.length} {comments.length === 1 ? 'comentário' : 'comentários'}
              </h2>
              {comments.length > 0 ? (
                <ol className="comments__list">
                  {comments.map((c) => (
                    <li key={c.id} className="comment">
                      <p className="comment__meta">
                        <strong>{c.autor || 'Anônimo'}</strong> · {formatDate(c.createdAt)}
                      </p>
                      {c.texto.split(/\n{2,}/).map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="comments__empty">Ninguém comentou ainda. Já passou por isso? Conte como resolveu.</p>
              )}
            </section>

            <div className="forms">
              <CommentForm problemId={p.id} />
              <FollowForm problemId={p.id} />
            </div>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
