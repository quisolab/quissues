import Link from 'next/link';
import { connection } from 'next/server';
import { Nav, Footer } from './components/SiteChrome';
import { ProblemForm } from './components/ProblemForm';
import { WaitlistForm } from './components/WaitlistForm';
import { ProblemCard } from './components/ProblemCard';
import { listPublicProblems } from '@/lib/problems';
import { CASES, CASE_STATUS_LABEL, getCase } from '@/lib/cases';

const FEATURED = getCase('01');
const ALL_IN_PRODUCTION = CASES.every((c) => c.status === 'em_producao');

async function latestProblems() {
  // Fora do try: o Next usa um erro interno para marcar a página como dinâmica, e o catch não pode engoli-lo.
  await connection();
  // A landing continua no ar mesmo se o banco estiver fora.
  try {
    return await listPublicProblems('votos', 6);
  } catch (err) {
    console.error('[home] problemas', err);
    return [];
  }
}

export default async function Home() {
  const problems = await latestProblems();
  return (
    <>
      <Nav />
      <main>
        {/* Hero */}
        <section className="section--ink hero" aria-labelledby="hero-t">
          <div className="grid-texture" aria-hidden="true" />
          <div className="container hero__inner">
            <div className="hero__copy">
              <p className="kicker">Para quem constrói com IA</p>
              <h1 className="h1" id="hero-t">
                O erro que a IA colocou no seu app já aconteceu com outra pessoa.
              </h1>
              <p className="lead">
                O Quissues reúne falhas reais de quem desenvolve com Lovable, Cursor, Bolt, Claude Code e afins. Cada caso
                traz o teste para saber se você tem o problema, a correção e o prompt pronto para colar na sua IA.
              </p>
              <div className="hero__actions">
                <a href="#participe" className="btn btn--accent">
                  Contar meu problema
                </a>
                <Link href="/problemas" className="btn btn--ghost">
                  Ver problemas da comunidade
                </Link>
              </div>
            </div>

            <article className="issue-card" aria-label="Exemplo de caso">
              <div className="issue-card__meta">
                <span className="issue-card__num">#{FEATURED.num}</span>
                <span className="badge badge--accent">CRÍTICA</span>
                <span className={FEATURED.status === 'publicado' ? 'badge badge--ok' : 'badge badge--muted'}>
                  {CASE_STATUS_LABEL[FEATURED.status].toUpperCase()}
                </span>
              </div>
              <h2 className="issue-card__title">Qualquer um lê e altera meu banco no Supabase</h2>
              <p className="issue-card__symptom">
                <span>Sintoma:</span> “Fiz meu app no Lovable e um cliente me avisou que consegue ver os pedidos dos outros.”
              </p>
              <div className="terminal" aria-label="Exemplo de teste rápido">
                <div className="terminal__comment"># teste rápido</div>
                <div className="terminal__cmd">$ curl &quot;.../rest/v1/pedidos?select=*&quot; -H &quot;apikey: …&quot;</div>
                <div className="terminal__out">→ 200 OK · pedidos de todos os clientes</div>
              </div>
              <div className="issue-card__foot">
                <div className="tags">
                  <span>Supabase</span>
                  <span>Lovable</span>
                  <span>Bolt</span>
                </div>
                <span className="issue-card__cta">Correção + prompt pronto</span>
              </div>
            </article>
          </div>
        </section>

        {/* Problema */}
        <section className="section" aria-labelledby="problema-sec-t">
          <div className="container">
            <div className="section-head">
              <p className="kicker">O problema</p>
              <h2 className="h2" id="problema-sec-t">
                A IA escreve o caminho feliz. Os furos ficam para você descobrir.
              </h2>
            </div>
            <div className="seam-grid seam-grid--3">
              <div className="cell">
                <span className="cell__num">01</span>
                <h3>Funciona na demo, quebra em produção</h3>
                <p>
                  Login, banco e pagamentos parecem prontos. A falha só aparece quando um cliente, ou um atacante, testa o
                  que ninguém testou.
                </p>
              </div>
              <div className="cell">
                <span className="cell__num">02</span>
                <h3>A resposta está espalhada</h3>
                <p>
                  Threads em inglês, vídeos longos, documentação técnica. Quem está com o app no ar precisa da solução
                  agora, em português.
                </p>
              </div>
              <div className="cell">
                <span className="cell__num">03</span>
                <h3>O mesmo erro se repete</h3>
                <p>
                  As IAs cometem os mesmos deslizes em milhares de projetos. Resolver uma vez, com cuidado, ajuda todo
                  mundo que vem depois.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section className="section section--ink" id="como-funciona" aria-labelledby="como-t">
          <div className="container">
            <div className="section-head">
              <p className="kicker">Como funciona</p>
              <h2 className="h2" id="como-t">
                Cada caso termina com o problema resolvido.
              </h2>
              <p>
                Um resumo simples para quem constrói sem formação técnica. O detalhe técnico, as exceções e as armadilhas
                para quem é dev.
              </p>
            </div>
            <ol className="seam-grid seam-grid--4">
              <li className="cell">
                <span className="cell__step">01 · SINTOMA</span>
                <h3>O que você está vendo</h3>
                <p>Escrito do jeito que você pesquisaria no Google.</p>
              </li>
              <li className="cell">
                <span className="cell__step">02 · TESTE RÁPIDO</span>
                <h3>Seu app tem isso?</h3>
                <p>Um teste de poucos minutos para confirmar antes de mexer em qualquer coisa.</p>
              </li>
              <li className="cell">
                <span className="cell__step">03 · CORREÇÃO</span>
                <h3>Como resolver</h3>
                <p>Passo a passo, código antes e depois, e o que costuma dar errado no meio.</p>
              </li>
              <li className="cell">
                <span className="cell__step">04 · PROMPT PRONTO</span>
                <h3>Cole na sua IA</h3>
                <p>E uma regra para o projeto, para a IA não repetir o erro.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* Da comunidade */}
        <section className="section section--paper-2" id="comunidade" aria-labelledby="comunidade-t">
          <div className="container">
            <div className="cases-head">
              <div className="section-head">
                <p className="kicker">Da comunidade</p>
                <h2 className="h2" id="comunidade-t">
                  Aconteceu com alguém. Aconteceu com você?
                </h2>
              </div>
              {problems.length > 0 && (
                <p>
                  <Link href="/problemas">Ver todos os problemas</Link>
                </p>
              )}
            </div>
            {problems.length > 0 ? (
              <ul className="cases">
                {problems.map((p) => (
                  <ProblemCard key={p.id} p={p} />
                ))}
              </ul>
            ) : (
              <div className="empty">
                <h3>Seja a primeira pessoa a registrar um problema.</h3>
                <p>
                  Travou em algo que a IA criou? Conte para a gente: a moderação revisa o relato e publica aqui, para ajudar
                  quem vem depois.
                </p>
                <a href="#participe" className="btn btn--ink btn--sm empty__cta">
                  Contar meu problema
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Casos em produção */}
        <section className="section section--ink cases-strip" id="casos" aria-labelledby="casos-t">
          <div className="container cases-strip__inner">
            <div className="cases-strip__copy">
              <p className="kicker">{ALL_IN_PRODUCTION ? 'Casos completos · em produção' : 'Casos completos'}</p>
              <h2 className="cases-strip__title" id="casos-t">
                Os relatos mais comuns viram casos com teste, correção e prompt pronto.
              </h2>
              <a href="#lista" className="btn btn--accent btn--sm">
                Receber por e-mail quando sair
              </a>
            </div>
            <ol className="cases-strip__list">
              {CASES.map((c) => (
                <li key={c.num}>
                  <span className="cases-strip__num">#{c.num}</span>
                  <span>{c.title}</span>
                  {!ALL_IN_PRODUCTION && (
                    <span className={c.status === 'publicado' ? 'badge badge--ok' : 'badge badge--muted'}>
                      {CASE_STATUS_LABEL[c.status].toUpperCase()}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Para quem */}
        <section className="section" aria-labelledby="quem-t">
          <div className="container">
            <div className="section-head">
              <p className="kicker">Para quem</p>
              <h2 className="h2" id="quem-t">
                Duas camadas no mesmo caso
              </h2>
            </div>
            <div className="seam-grid seam-grid--2">
              <div className="cell cell--audience">
                <h3>Vibe coders</h3>
                <p>
                  Você constrói com Lovable, Bolt ou v0 e não quer virar especialista em segurança. Encontra a explicação em
                  linguagem simples, o teste e o prompt para a IA corrigir por você.
                </p>
              </div>
              <div className="cell cell--audience">
                <h3>Devs que usam IA</h3>
                <p>
                  Você usa Cursor, Claude Code ou Copilot e revisa o que a IA gera. Encontra o detalhe técnico, as exceções
                  e as regras para colocar no projeto e evitar que o erro volte.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Participe */}
        <section className="section section--ink" id="participe" aria-labelledby="participe-t">
          <div className="grid-texture" aria-hidden="true" />
          <div className="container">
            <div className="section-head">
              <p className="kicker">Participe</p>
              <h2 className="h2" id="participe-t">
                Travou em algo que a IA criou? Conte para a gente.
              </h2>
              <p>
                Com a sua autorização, publicamos o relato revisado em <Link href="/problemas">Problemas</Link>, onde outras pessoas
                dizem se aconteceu com elas também e comentam como resolveram. Os mais comuns viram casos completos.
              </p>
            </div>
            <div className="forms">
              <ProblemForm />
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
