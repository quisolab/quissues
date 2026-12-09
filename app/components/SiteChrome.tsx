import Link from 'next/link';

export function Brand({ small = false }: { small?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label="Quissues — início">
      <span className="brand__mark" aria-hidden="true" style={small ? { width: 18, height: 18, fontSize: 11 } : undefined}>
        !
      </span>
      <span className="brand__name" style={small ? { fontSize: 13 } : undefined}>
        QUISSUES
      </span>
    </Link>
  );
}

export function Nav() {
  return (
    <header className="nav">
      <nav className="container nav__inner" aria-label="Principal">
        <Brand />
        <div className="nav__links">
          <Link href="/#casos" className="nav__secondary">
            Casos
          </Link>
          <Link href="/problemas">Problemas</Link>
          <Link href="/#como-funciona" className="nav__secondary">
            Como funciona
          </Link>
          <Link href="/#participe" className="nav__secondary">
            Enviar problema
          </Link>
          <Link href="/#lista" className="btn btn--accent btn--sm">
            Receber casos
          </Link>
        </div>
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__bottom">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Brand small />
            <span className="footer__by">by Quiso Lab</span>
          </div>
          <div className="footer__links">
            <Link href="/privacidade">Privacidade (LGPD)</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
