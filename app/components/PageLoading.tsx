import { Nav, Footer } from './SiteChrome';

/** Esqueleto mostrado na hora do clique, enquanto o servidor busca os dados. */
export function PageLoading({ label }: { label: string }) {
  return (
    <>
      <Nav />
      <main className="section" aria-busy="true">
        <div className="container loading">
          <span className="sr-only">{label}</span>
          <div className="loading__bar loading__bar--short" />
          <div className="loading__bar loading__bar--title" />
          <div className="loading__block" />
          <div className="loading__block" />
        </div>
      </main>
      <Footer />
    </>
  );
}
