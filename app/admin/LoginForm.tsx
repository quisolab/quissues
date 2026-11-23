'use client';

import { useActionState } from 'react';
import { adminLogin } from './actions';
import type { FormState } from '@/app/actions';

const initial: FormState = { status: 'idle' };

export function LoginForm() {
  const [state, action, pending] = useActionState(adminLogin, initial);
  return (
    <form action={action} className="form form--light admin-login" aria-labelledby="login-t">
      <h1 className="form__title" id="login-t">Moderação</h1>
      <div className="field">
        <label htmlFor="senha">Senha</label>
        <input id="senha" name="senha" type="password" autoComplete="current-password" required />
      </div>
      {state.status === 'error' && state.message && (
        <p className="form__error" role="alert">
          {state.message}
        </p>
      )}
      <button type="submit" className="btn btn--ink form__submit" disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
