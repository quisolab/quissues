'use client';

import { useActionState, useEffect, useOptimistic, useRef, startTransition, type FormEvent } from 'react';
import { voteProblem, commentProblem, followProblem, type FormState } from '@/app/actions';

const initial: FormState = { status: 'idle' };

// Envia sem o reset automático do React 19: em caso de erro, a pessoa não perde o que digitou.
function submitWith(action: (data: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  };
}

export function VoteButton({ problemId, votes, voted }: { problemId: number; votes: number; voted: boolean }) {
  const [state, action, pending] = useActionState(voteProblem, initial);
  // Mostra o clique na hora; a revalidação do servidor traz o número oficial logo depois.
  const [view, toggle] = useOptimistic({ votes, voted }, (s) => ({
    voted: !s.voted,
    votes: Math.max(0, s.votes + (s.voted ? -1 : 1)),
  }));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => {
      toggle(null);
      action(data);
    });
  }

  return (
    <form action={action} onSubmit={onSubmit} className="vote">
      <input type="hidden" name="problemId" value={problemId} />
      <button
        type="submit"
        className={`vote__btn${view.voted ? ' vote__btn--on' : ''}`}
        disabled={pending}
        aria-pressed={view.voted}
        title={view.voted ? 'Clique para desfazer' : undefined}
      >
        <span className="vote__count">{view.votes}</span>
        <span>{view.voted ? 'Você também passou por isso' : 'Aconteceu comigo também'}</span>
      </button>
      {state.status === 'error' && state.message && (
        <p className="field__error" role="alert">
          {state.message}
        </p>
      )}
    </form>
  );
}

export function CommentForm({ problemId }: { problemId: number }) {
  const [state, action, pending] = useActionState(commentProblem, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const err = state.fieldErrors ?? {};

  // Comentário publicado: limpa o formulário para um próximo.
  useEffect(() => {
    if (state.status === 'success') formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={submitWith(action)}
      className="form form--light"
      aria-labelledby="comentar-t"
      noValidate
    >
      <h3 className="form__title" id="comentar-t">Comentar</h3>
      <input type="hidden" name="problemId" value={problemId} />

      <div className="field">
        <label htmlFor="comentario-texto">Como você resolveu, ou o que descobriu?</label>
        <textarea
          id="comentario-texto"
          name="texto"
          rows={4}
          required
          minLength={10}
          maxLength={2000}
          aria-invalid={Boolean(err.texto)}
          aria-describedby="comentario-dica"
        />
        <p className="field__hint" id="comentario-dica">
          Seu comentário aparece na hora. Não cole senhas, chaves de API nem dados de clientes.
        </p>
        {err.texto && <p className="field__error">{err.texto}</p>}
      </div>

      <div className="field">
        <label htmlFor="comentario-autor">
          Nome <span className="field__optional">(opcional; em branco aparece como anônimo)</span>
        </label>
        <input id="comentario-autor" name="autor" type="text" maxLength={60} autoComplete="nickname" aria-invalid={Boolean(err.autor)} />
        {err.autor && <p className="field__error">{err.autor}</p>}
      </div>

      <div className="hp" aria-hidden="true">
        <label htmlFor="website-comentario">Não preencha</label>
        <input id="website-comentario" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === 'error' && state.message && (
        <p className="form__error" role="alert">
          {state.message}
        </p>
      )}
      {state.status === 'success' && (
        <p className="form__success form__success--light" role="status">
          {state.message}
        </p>
      )}

      <p className="form__legal form__legal--light">
        Ao enviar, você concorda com a <a href="/privacidade">Política de Privacidade</a>.
      </p>
      <button type="submit" className="btn btn--ink form__submit" disabled={pending}>
        {pending ? 'Publicando…' : 'Publicar comentário'}
      </button>
    </form>
  );
}

export function FollowForm({ problemId }: { problemId: number }) {
  const [state, action, pending] = useActionState(followProblem, initial);

  if (state.status === 'success') {
    return (
      <div className="form form--dark" role="status">
        <h3 className="form__title">Seguir este problema</h3>
        <p className="form__success">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={submitWith(action)} className="form form--dark" aria-labelledby="seguir-t" noValidate>
      <h3 className="form__title" id="seguir-t">Seguir este problema</h3>
      <p className="form__lead">Receba um e-mail quando ele virar caso completo, com teste, correção e prompt pronto.</p>
      <input type="hidden" name="problemId" value={problemId} />

      <div className="field">
        <label htmlFor="seguir-email">Seu e-mail</label>
        <input
          id="seguir-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="voce@email.com"
          aria-invalid={Boolean(state.fieldErrors?.email)}
        />
        {state.fieldErrors?.email && <p className="field__error">{state.fieldErrors.email}</p>}
      </div>

      <div className="hp" aria-hidden="true">
        <label htmlFor="website-seguir">Não preencha</label>
        <input id="website-seguir" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === 'error' && state.message && (
        <p className="form__error" role="alert">
          {state.message}
        </p>
      )}

      <p className="form__legal">
        Ao seguir, você concorda com a <a href="/privacidade">Política de Privacidade</a>.
      </p>
      <button type="submit" className="btn btn--accent form__submit" disabled={pending}>
        {pending ? 'Enviando…' : 'Me avise'}
      </button>
    </form>
  );
}
