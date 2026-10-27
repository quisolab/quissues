# Quissues

Falhas reais de quem desenvolve com IA — com teste rápido, correção e prompt pronto. By Quiso Lab.

Esta é a **Fase 0** (validação): landing page com lista de espera e formulário "Contar meu problema".
Na Fase 1, este mesmo projeto vira a plataforma (páginas de caso, busca, comunidade).

## Stack

- Next.js 16 (App Router, TypeScript), React 19
- Postgres (no Railway), acesso com `pg` e consultas parametrizadas
- Validação com `zod`; rate limit por hash de IP; honeypot contra robôs
- Fontes self-hosted (`@fontsource`), sem chamadas a serviços de terceiros

## Deploy no Railway

1. **New Project → Deploy from GitHub repo** → escolha `quisolab/quissues`.
2. No mesmo projeto: **+ New → Database → PostgreSQL**.
3. No serviço `quissues`, aba **Variables**, adicione:

   | Variável | Valor |
   | --- | --- |
   | `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` (referência ao banco, rede privada) |
   | `IP_HASH_SALT` | um texto longo e aleatório (ex.: gerado por um gerenciador de senhas) |
   | `NEXT_PUBLIC_SITE_URL` | `https://quissues.com` (ou o domínio `.up.railway.app` enquanto não houver domínio) |

4. **Settings → Networking → Generate Domain** para ter um endereço público na hora.
5. Domínio próprio: **Settings → Networking → Custom Domain** → `quissues.com`, e crie no seu registrador
   o registro DNS que o Railway mostrar.

O Railway detecta o Next.js e roda `npm run build` e `npm start`. O `start` aplica o esquema do banco
(`db/schema.sql`, idempotente) antes de subir o servidor, então não há passo manual de migração.

## Ver os inscritos e relatos

No Railway, abra o serviço **Postgres → Data**. Tabelas:

- `waitlist` — e-mail e perfil (vibe coder ou dev)
- `problem_reports` — ferramenta, relato, e-mail opcional, autorização de publicar e `status`
  (`novo`, `em_analise`, `virou_caso`, `descartado`)
- `submission_log` — só hashes de IP para o rate limit, apagados após 1 dia

## Rodar localmente

```bash
cp .env.example .env.local   # ajuste DATABASE_URL
npm install
npm run migrate
npm run dev
```

## Segurança (o Quissues pratica o que ensina)

- Nenhuma chave no front-end; o banco só é acessado pelo servidor.
- Consultas SQL parametrizadas (Caso 09).
- Validação no servidor de todos os campos; mesma resposta para e-mail novo ou repetido.
- Rate limit de 5 envios por hora por IP em cada formulário (Caso 07).
- Cabeçalhos de segurança: CSP, HSTS, `X-Frame-Options`, `nosniff`.
- IP nunca é guardado; só um hash com sal, por 1 dia (LGPD).
