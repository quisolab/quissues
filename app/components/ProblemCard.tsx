import Link from 'next/link';
import { STATUS_LABEL, formatDate, type PublicProblem } from '@/lib/problems';

function excerpt(text: string, max = 180): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max).trimEnd()}…` : clean;
}

export function ProblemCard({ p }: { p: PublicProblem }) {
  return (
    <li className="case problem-card">
      <div className="case__meta">
        <span className="case__num">#{p.id}</span>
        <span className="badge badge--outline">{p.ferramenta}</span>
        {p.status === 'virou_caso' && <span className="badge badge--ok">{STATUS_LABEL.virou_caso}</span>}
      </div>
      <h3>
        <Link href={`/problemas/${p.id}`} className="problem-card__link">
          {p.titulo || excerpt(p.texto, 80)}
        </Link>
      </h3>
      <p className="problem-card__excerpt">{excerpt(p.texto)}</p>
      <p className="problem-card__stats">
        <span>
          {p.votos > 0 ? (
            <>
              <strong>{p.votos}</strong> {p.votos === 1 ? 'pessoa passou' : 'pessoas passaram'} por isso
            </>
          ) : (
            'Seja a primeira pessoa a marcar'
          )}
        </span>
        <span>
          {p.comentarios} {p.comentarios === 1 ? 'comentário' : 'comentários'}
        </span>
        <span>{formatDate(p.publicadoEm)}</span>
      </p>
    </li>
  );
}
