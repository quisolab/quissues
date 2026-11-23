'use client';

import { useActionState, startTransition, type FormEvent } from 'react';
import { reportProblem, type FormState } from '@/app/actions';
import { FERRAMENTAS } from '@/lib/constants';

const initial: FormState = { status: 'idle' };

export function ProblemForm() {
  const [state, action, pending] = useActionState(reportProblem, initial);

  // Envia sem o reset automático do React 19: em caso de erro, a pessoa não perde o que digitou.
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }
  const err = state.fieldErrors ?? {};

  if (state.status === 'success') {
    return (
      <div className="form form--light form--wide" role="status">
        <h3 className="form__title">Contar meu problema</h3>
        <p className="form__success form__success--light">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} onSubmit={onSubmit} className="form form--light form--wide" aria-labelledby="problema-t" noValidate>
      <h3 className="form__title" id="problema-t">Contar meu problema</h3>

      <div className="field">
        <label htmlFor="titulo-problema">Resuma o problema em uma frase</label>
        <input
          id="titulo-problema"
          name="titulo"
          type="text"
          required
          minLength={5}
          maxLength={140}
          placeholder="Ex.: Cliente vê os pedidos dos outros trocando o número na URL"
          aria-invalid={Boolean(err.titulo)}
        />
        {err.titulo && <p className="field__error">{err.titulo}</p>}
      </div>

      <div className="field">
        <label htmlFor="ferramenta">Com qual ferramenta você está construindo?</label>
        <select id="ferramenta" name="ferramenta" defaultValue="" required aria-invalid={Boolean(err.ferramenta)}>
          <option value="" disabled>
            Escolha uma opção
          </option>
          {FERRAMENTAS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        {err.ferramenta && <p className="field__error">{err.ferramenta}</p>}
      </div>

      <div className="field">
        <label htmlFor="problema">O que aconteceu?</label>
        <textarea
          id="problema"
          name="problema"
          rows={5}
          required
          minLength={20}
          maxLength={4000}
          placeholder="Ex.: meu app no Lovable mostra os pedidos de outros clientes quando troco o número na URL."
          aria-invalid={Boolean(err.problema)}
          aria-describedby="problema-dica"
        />
        <p className="field__hint" id="problema-dica">
          Não cole senhas, chaves de API nem dados de clientes.
        </p>
        {err.problema && <p className="field__error">{err.problema}</p>}
      </div>

      <div className="field">
        <label htmlFor="email-problema">
          Seu e-mail <span className="field__optional">(opcional, para avisarmos quando virar caso)</span>
        </label>
        <input
          id="email-problema"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@email.com"
          aria-invalid={Boolean(err.email)}
        />
        {err.email && <p className="field__error">{err.email}</p>}
      </div>

      <label className="choice choice--light">
        <input type="checkbox" name="autoriza" /> Autorizo publicar meu relato de forma anônima em Problemas, depois de revisado e sem dados do meu app.
      </label>

      <div className="hp" aria-hidden="true">
        <label htmlFor="website-problema">Não preencha</label>
        <input id="website-problema" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state.status === 'error' && state.message && <p className="form__error" role="alert">{state.message}</p>}

      <p className="form__legal form__legal--light">
        Ao enviar, você concorda com a <a href="/privacidade">Política de Privacidade</a>.
      </p>
      <button type="submit" className="btn btn--ink form__submit" disabled={pending}>
        {pending ? 'Enviando…' : 'Enviar problema'}
      </button>
    </form>
  );
}
