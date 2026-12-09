<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Quissues: regras do projeto

- **Gerenciador de pacotes: npm.** O lockfile oficial é `package-lock.json`; não commite `pnpm-lock.yaml` nem `yarn.lock`
  (o Railway escolhe o gerenciador pelo lockfile).
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`) com a descrição em português; nunca adicione o Claude (ou outra IA) como co-autor nem rodapés de atribuição.
- **Textos do site em português do Brasil**, linguagem simples para vibe coders.
- **Banco:** `db/schema.sql` é aplicado a cada `npm start` e precisa ser idempotente (`create ... if not exists`,
  `add column if not exists`). Consultas sempre parametrizadas, pelo servidor (`lib/db.ts`, `server-only`).
- **Dados no servidor:** páginas que consultam o banco chamam `connection()` (ver `lib/problems.ts`); o projeto não usa
  Cache Components.
- **Admin (`/admin`):** toda página e toda server action de admin chama `isAdmin()`/`requireAdmin()` no servidor.
  Esconder botão na tela não é proteção.
- **Formulários públicos:** validação com `zod` no servidor, honeypot `website` e `checkRateLimit` por hash de IP.
- **Privacidade:** dado novo coletado → atualize `app/privacidade/page.tsx`.
- **Antes de entregar:** `npm run typecheck`.
