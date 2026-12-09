import type { Metadata } from 'next';
import Link from 'next/link';
import { Nav, Footer } from '../components/SiteChrome';
import { ProblemCard } from '../components/ProblemCard';
import { listPublicProblems, type ProblemOrder } from '@/lib/problems';

export const metadata: Metadata = {
  title: 'Problemas da comunidade — Quissues',
  description:
    'Relatos reais de quem constrói com Lovable, Cursor, Bolt e Claude Code. Diga se aconteceu com você também e acompanhe quando viram caso completo.',
  alternates: { canonical: '/problemas' },
};

export default async function Problemas({ searchParams }: { searchParams: Promise<{ ordem?: string | string[] }> }) {
  const { ordem } = await searchParams;
  const order: ProblemOrder = ordem === 'recentes' ? 'recentes' : 'votos';
  const problems = await listPublicProblems(order);

  return (
    <>
      <Nav />
      <main>
        <section className="section section--paper-2" aria-labelledby="problemas-t">
          <div className="container">
            <div className="cases-head">
              <div className="section-head">
                <p className="kicker">Da comunidade</p>
                <h1 className="h2" id="problemas-t">
                  Problemas que a IA deixou no app de alguém
                </h1>
                <p className="section-head__muted">
                  Relatos enviados por quem constrói com IA, revisados antes de publicar. Os que mais aparecem viram casos
                  completos, com teste, correção e prompt pronto.
                </p>
              </div>
              <Link href="/#participe" className="btn btn--ink btn--sm">
                Contar meu problema
              </Link>
            </div>

            <nav className="order-tabs" aria-label="Ordenar problemas">
              <Link href="/problemas" aria-current={order === 'votos' ? 'page' : undefined}>
                Mais comuns
              </Link>
              <Link href="/problemas?ordem=recentes" aria-current={order === 'recentes' ? 'page' : undefined}>
                Mais recentes
              </Link>
            </nav>

            {problems.length > 0 ? (
              <ul className="cases">
                {problems.map((p) => (
                  <ProblemCard key={p.id} p={p} />
                ))}
              </ul>
            ) : (
              <div className="empty">
                <h2>Nenhum problema publicado ainda.</h2>
                <p>
                  Os primeiros relatos estão em revisão. Travou em algo que a IA criou?{' '}
                  <Link href="/#participe">Conte para a gente</Link> e ajude quem vem depois.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
