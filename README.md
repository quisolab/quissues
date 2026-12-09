# Quissues

Falhas reais de quem desenvolve com IA — com teste rápido, correção e prompt pronto. By Quiso Lab.

Landing page com "Receber casos novos" (e-mail) e "Contar meu problema", e a área pública **Problemas**:

- `/problemas` e `/problemas/[id]`: relatos publicados, com "Aconteceu comigo também", comentários e "Seguir por e-mail".
- Um relato só aparece se a pessoa autorizou **e** a moderação publicou (com título e texto revisados).
- Comentários saem publicados na hora; a moderação pode remover em `/admin`.
- "Aconteceu comigo também" pode ser desfeito clicando de novo.
- `/admin`: moderação protegida por `ADMIN_PASSWORD` (cookie assinado, 12 h). Revisa relatos, remove comentários, muda status
  e mostra os e-mails de quem segue cada problema (o aviso por e-mail ainda é manual).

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
   | `ADMIN_PASSWORD` | senha da moderação em `/admin` (12+ caracteres) |
   | `NEXT_PUBLIC_SITE_URL` | `https://quissues.com` (ou o domínio `.up.railway.app` enquanto não houver domínio) |

4. **Settings → Networking → Generate Domain** para ter um endereço público na hora.
5. Domínio próprio: **Settings → Networking → Custom Domain** → `quissues.com`, e crie no seu registrador
   o registro DNS que o Railway mostrar.

O Railway detecta o Next.js e roda `npm run build` e `npm start`. O `start` aplica o esquema do banco
(`db/schema.sql`, idempotente) antes de subir o servidor, então não há passo manual de migração.

## Ver inscritos, relatos e comentários

Use a moderação em `/admin`, ou no Railway abra o serviço **Postgres → Data**. Tabelas:

- `waitlist` — quem pediu para receber casos novos: e-mail e perfil (vibe coder ou dev)
- `problem_reports` — ferramenta, relato, e-mail opcional, autorização de publicar e `status`
  (`novo`, `em_analise`, `virou_caso`, `descartado`)
  e, se publicado, `titulo`, `texto_publico` e `publicado_em`
- `problem_votes` — "Aconteceu comigo também" (hash de IP por problema)
- `problem_comments` — comentários (`pendente`, `aprovado`, `rejeitado`)
- `problem_follows` — e-mails de quem segue um problema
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

## Como contribuir

Dá para ajudar sem programar, contando um problema pelo formulário do site, ou com código, casos novos e relatos de
bug. O passo a passo está no [CONTRIBUTING.md](CONTRIBUTING.md).

## Licença

Código aberto sob a [licença MIT](LICENSE). © 2026 Quiso Lab (Quissumua Cardoso Soluções Tecnológicas LTDA).
