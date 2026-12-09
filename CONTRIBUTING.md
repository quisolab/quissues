# Como contribuir com o Quissues

Obrigado por querer ajudar! O Quissues reúne falhas reais de quem desenvolve com IA, com teste rápido, correção e prompt
pronto. Dá para contribuir de dois jeitos, e você não precisa programar para o primeiro.

- [1. Registrar um problema pelo site (sem programar)](#1-registrar-um-problema-pelo-site-sem-programar)
- [2. Contribuir com código](#2-contribuir-com-código)
- [3. Propor um novo caso completo](#3-propor-um-novo-caso-completo)

---

## 1. Registrar um problema pelo site (sem programar)

A IA criou algo no seu app que deu errado? Conte para a gente.

1. Abra o site e vá até **Contar meu problema** (no fim da página inicial).
2. Escolha a ferramenta que você usou (Lovable, Cursor, Bolt, v0, Claude Code, Copilot ou outra).
3. Descreva o que aconteceu: o que você viu, o que esperava e, se souber, o que pediu para a IA.
4. Se quiser, deixe seu e-mail e marque se autoriza publicar o relato.

O que acontece depois:

- **Nada aparece no site sem revisão.** A moderação tira nomes, links, chaves e dados do seu app antes de publicar.
- Relatos publicados vão para a página **Problemas**, onde outras pessoas marcam "Aconteceu comigo também" e comentam
  como resolveram.
- Os problemas mais comuns viram **casos completos**.

> **Não cole senhas, chaves de API, tokens ou dados de clientes** no relato. Descreva o problema com dados fictícios.

---

## 2. Contribuir com código

### O que você precisa

- [Node.js](https://nodejs.org/) 20.9 ou mais novo
- [npm](https://docs.npmjs.com/) (vem com o Node). **Use npm**, não pnpm nem yarn: o deploy escolhe o gerenciador pelo
  lockfile, e o oficial é o `package-lock.json`.
- Um Postgres local. O jeito mais simples é com Docker:

  ```bash
  docker run --name quissues-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=quissues -p 5432:5432 -d postgres:16
  ```

### Rodar localmente

```bash
git clone https://github.com/quisolab/quissues.git
cd quissues
cp .env.example .env.local   # depois ajuste os valores (veja abaixo)
npm install
npm run migrate              # cria as tabelas no seu banco local
npm run dev                  # abre em http://localhost:3000
```

`npm run migrate` aplica o `db/schema.sql`. Ele pode rodar quantas vezes você quiser: só cria o que ainda não existe.

### Variáveis de ambiente

Ficam no `.env.local` (que o Git ignora). Os nomes estão no [`.env.example`](.env.example); **nunca commite valores
reais**.

| Variável | Obrigatória | Para que serve |
| --- | --- | --- |
| `DATABASE_URL` | Sim | Endereço do Postgres. Local: `postgresql://postgres:postgres@localhost:5432/quissues` (com o Docker acima). |
| `DATABASE_SSL` | Não | `true` só se o banco exigir SSL (ex.: URL pública do Railway). Local: `false`. |
| `IP_HASH_SALT` | Sim | Texto aleatório usado no hash de IP do limite de envios. Local: qualquer texto longo. |
| `ADMIN_PASSWORD` | Não | Senha da moderação em `/admin` (12 caracteres ou mais). Sem ela, o `/admin` fica desligado. |
| `NEXT_PUBLIC_SITE_URL` | Não | Endereço público do site, usado em SEO, sitemap e robots. Local: `http://localhost:3000`. |
| `DATABASE_POOL_MAX` | Não | Máximo de conexões abertas com o banco. Padrão: 5. |

> Use sempre um **banco local** para desenvolver. Nunca aponte o `.env.local` para o banco de produção.

### Regras do projeto

As regras completas estão no [`AGENTS.md`](AGENTS.md). As principais:

- **Textos do site em português do Brasil**, em linguagem simples (o público inclui vibe coders).
- **Banco:** toda mudança vai no `db/schema.sql` e precisa poder rodar de novo sem erro (`create ... if not exists`,
  `add column if not exists`). Consultas sempre parametrizadas e só no servidor (`lib/db.ts`).
- **Admin:** toda página e toda server action de `/admin` checa `isAdmin()`/`requireAdmin()` no servidor. Esconder um
  botão na tela não é proteção.
- **Formulários públicos:** validação com `zod` no servidor, campo-armadilha `website` contra robôs e `checkRateLimit`.
- **Privacidade:** se passar a coletar algum dado novo, atualize `app/privacidade/page.tsx`.

### Fluxo de trabalho

- **Ninguém faz push direto na `main`.** Tudo entra por pull request, inclusive o trabalho dos mantenedores.
- **Contribuidores externos trabalham por fork:** faça um fork, crie a branch no seu fork e abra o PR para a `main`
  deste repositório.
- **O PR só é mesclado com o CI passando** (lint, typecheck e build) **e todas as conversas resolvidas.**
- **Merge por squash:** o PR vira um commit só na `main`, com o título do PR. A branch é apagada depois do merge.
- **Nunca commite `.env` nem segredos.** O `.gitignore` já ignora `.env` e variações (`.env.local`,
  `.env.production`...); só o `.env.example`, sem valores reais, vai para o repositório. Achou um segredo commitado?
  Avise pelo canal privado do [SECURITY.md](SECURITY.md).
- **Falha de segurança no próprio Quissues** não vira issue pública: siga o [SECURITY.md](SECURITY.md).

### Branch

Crie a branch a partir da `main` atualizada, com um prefixo e um nome curto em português, com hífens:

| Prefixo | Quando usar | Exemplo |
| --- | --- | --- |
| `feat/` | Algo novo | `feat/busca-de-problemas` |
| `fix/` | Correção de bug | `fix/contador-de-votos` |
| `docs/` | Só documentação | `docs/guia-de-deploy` |
| `chore/` | Manutenção, dependências, configuração | `chore/atualiza-next` |

### Commits

Use o padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/): um tipo, dois-pontos e a
descrição **em português**, curta, dizendo o que o commit faz.

| Tipo | Quando usar | Exemplo |
| --- | --- | --- |
| `feat:` | Algo novo para quem usa o site | `feat: adiciona busca na página de problemas` |
| `fix:` | Correção de bug | `fix: corrige contagem de votos repetidos` |
| `docs:` | Só documentação | `docs: explica como rodar o banco com Docker` |
| `chore:` | Manutenção, dependências, configuração, CI | `chore: atualiza o Next para 16.4.6` |

- Um assunto por commit. Se precisar explicar o porquê, use o corpo da mensagem.
- O **título do PR** segue o mesmo padrão, porque é ele que vira o commit na `main` no squash.
- Sem rodapés de co-autoria de IA (`Co-Authored-By` de assistentes de código).

### Abrir um pull request

1. Externo: faça um fork. Com acesso ao repositório: crie a branch direto aqui.
2. Antes de enviar, rode:

   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```

3. Abra o PR para a `main`. O modelo de PR já traz as perguntas: **o que mudou**, **por quê**, **como testar** e o
   checklist. Se mudou algo na tela, coloque um print.
4. Mantenha o PR pequeno e focado. Se mudou o banco, avise no PR e confira que o `db/schema.sql` continua rodando de
   novo sem erro.
5. O CI roda sozinho. PRs externos precisam da aprovação de um mantenedor; responda os comentários e marque as
   conversas como resolvidas.

Achou um bug mas não vai corrigir? Abra uma issue com o modelo **Relatar bug no site**.

---

## 3. Propor um novo caso completo

Um **caso completo** é um problema comum transformado em guia. Todo caso segue a mesma estrutura:

| Parte | O que contém |
| --- | --- |
| **Problema** | O sintoma do jeito que a pessoa pesquisaria no Google ("um cliente vê os pedidos de outro"), quais ferramentas costumam causar e a gravidade. |
| **Teste rápido** | Um teste de poucos minutos para a pessoa confirmar se o app dela tem o problema, antes de mexer em qualquer coisa. Com o resultado esperado se tiver e se não tiver. |
| **Correção** | Passo a passo, código antes e depois, e o que costuma dar errado no meio. Uma parte simples para vibe coders e o detalhe técnico para devs. |
| **Prompt pronto** | Um texto para colar na IA que corrige o problema, mais uma regra para o projeto, para a IA não repetir o erro. |

Para propor:

1. Veja se o tema já não está na lista de casos da página inicial ou em uma issue aberta.
2. Abra uma issue com o modelo **Sugerir novo caso** e preencha o que souber. Não precisa ter tudo: um bom problema com
   um teste rápido já ajuda muito.
3. A gente revisa, testa a correção e, se fizer sentido, o caso entra na fila.

> Use **dados fictícios** em tudo (URLs, chaves, nomes). Nunca mostre um app real vulnerável que não é seu.
