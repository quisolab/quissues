export function Brand({ small = false }: { small?: boolean }) {
  return (
    <a href="/" className="brand" aria-label="Quissues — início">
      <span className="brand__mark" aria-hidden="true" style={small ? { width: 18, height: 18, fontSize: 11 } : undefined}>
        !
      </span>
      <span className="brand__name" style={small ? { fontSize: 13 } : undefined}>
        QUISSUES
      </span>
    </a>
  );
}

export function Nav() {
  return (
    <header className="nav">
      <nav className="container nav__inner" aria-label="Principal">
        <Brand />
        <div className="nav__links">
          <a href="/#casos" className="nav__secondary">
            Casos
          </a>
          <a href="/problemas">Problemas</a>
          <a href="/#como-funciona" className="nav__secondary">
            Como funciona
          </a>
          <a href="/#participe" className="nav__secondary">
            Enviar problema
          </a>
          <a href="/#lista" className="btn btn--accent btn--sm">
            Receber casos
          </a>
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__cta">
          <p>
            <strong>Seu app foi feito com IA e já está no ar?</strong>A Quiso Lab faz auditoria de segurança em apps criados
            com IA e corrige o que encontrar.
          </p>
          <a href="https://quisolab.com" className="btn btn--ghost btn--sm" rel="noopener">
            Falar com a Quiso Lab
          </a>
        </div>
        <div className="footer__bottom">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Brand small />
            <span className="footer__by">by Quiso Lab</span>
          </div>
          <div className="footer__links">
            <a href="/privacidade">Privacidade (LGPD)</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
