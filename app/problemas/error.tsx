'use client';

import { useEffect } from 'react';
import { Nav, Footer } from '../components/SiteChrome';

// Vale para /problemas e /problemas/[id]: se o banco não responder, mostra isto em vez da tela de erro.
export default function ProblemasError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Nav />
      <main className="section">
        <div className="container">
          <div className="empty" role="alert">
            <h2>Não conseguimos carregar os problemas agora.</h2>
            <p>Pode ser uma instabilidade momentânea. Tente de novo em alguns segundos.</p>
            <p style={{ marginTop: 16 }}>
              <button type="button" className="btn btn--ink btn--sm" onClick={() => retry()}>
                Tentar de novo
              </button>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
