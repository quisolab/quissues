'use client';

import { useActionState, startTransition, type FormEvent } from 'react';
import { joinWaitlist, type FormState } from '@/app/actions';

const initial: FormState = { status: 'idle' };

export function WaitlistForm() {
  const [state, action, pending] = useActionState(joinWaitlist, initial);

  // Envia sem o reset automático do React 19: em caso de erro, a pessoa não perde o que digitou.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  if (state.status === 'success') {
    return (
      <div className="form form--dark" id="lista" role="status">
        <h3 className="form__title">Receber casos novos</h3>
        <p className="form__success">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit} className="form form--dark" id="lista" aria-labelledby="lista-t" noValidate>
      <h3 className="form__title" id="lista-t">Receber casos novos</h3>
      <p className="form__lead">Um e-mail quando sair caso completo, com teste, correção e prompt pronto.</p>

      <div className="field">
        <label htmlFor="email-lista">Seu e-mail</label>
        <input
          id="email-lista"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="voce@email.com"
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={state.fieldErrors?.email ? 'email-lista-erro' : undefined}
        />
        {state.fieldErrors?.email && <p className="field__error" id="email-lista-erro">{state.fieldErrors.email}</p>}
      </div>

      <fieldset className="field">
        <legend>Você é</legend>
        <label className="choice">
          <input type="radio" name="perfil" value="vibe_coder" required /> Vibe coder
        </label>
        <label className="choice">
          <input type="radio" name="perfil" value="dev" /> Dev que usa IA
        </label>
        {state.fieldErrors?.perfil && <p className="field__error">{state.fieldErrors.perfil}</p>}
      </fieldset>

      <div className="hp" aria-hidden="true">
        <label htmlFor="website-lista">Não preencha</label>
        <input id="website-lista" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === 'error' && state.message && <p className="form__error" role="alert">{state.message}</p>}

      <p className="form__legal">
        Ao assinar, você concorda com a <a href="/privacidade">Política de Privacidade</a>. Sem spam; saia quando quiser.
      </p>
      <button type="submit" className="btn btn--accent form__submit" disabled={pending}>
        {pending ? 'Enviando…' : 'Quero receber'}
      </button>
    </form>
  );
}
