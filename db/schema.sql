-- Quissues — esquema inicial (idempotente; roda a cada start).

create table if not exists waitlist (
  id          bigserial primary key,
  email       text not null,
  perfil      text not null check (perfil in ('vibe_coder', 'dev')),
  created_at  timestamptz not null default now()
);

create unique index if not exists waitlist_email_lower_idx on waitlist (lower(email));

create table if not exists problem_reports (
  id                 bigserial primary key,
  ferramenta         text not null,
  problema           text not null,
  email              text,
  autoriza_publicar  boolean not null default false,
  status             text not null default 'novo' check (status in ('novo', 'em_analise', 'virou_caso', 'descartado')),
  created_at         timestamptz not null default now()
);

create index if not exists problem_reports_created_idx on problem_reports (created_at desc);

-- Registro mínimo para rate limit: só o hash do IP (com sal), nunca o IP em si.
create table if not exists submission_log (
  id          bigserial primary key,
  ip_hash     text not null,
  kind        text not null,
  created_at  timestamptz not null default now()
);

create index if not exists submission_log_lookup_idx on submission_log (ip_hash, kind, created_at desc);

-- Fase 1: relatos públicos (moderados), votos, comentários e quem segue cada problema.

-- Texto público é revisado pela moderação antes de publicar; o relato original fica intacto.
alter table problem_reports add column if not exists titulo text;
alter table problem_reports add column if not exists texto_publico text;
alter table problem_reports add column if not exists publicado_em timestamptz;

create index if not exists problem_reports_publicado_idx on problem_reports (publicado_em desc) where publicado_em is not null;

-- "Aconteceu comigo também": um voto por pessoa (hash de IP com sal, específico do problema).
create table if not exists problem_votes (
  problem_id  bigint not null references problem_reports (id) on delete cascade,
  voter_hash  text not null,
  created_at  timestamptz not null default now(),
  primary key (problem_id, voter_hash)
);

-- Comentários só aparecem depois de aprovados.
create table if not exists problem_comments (
  id          bigserial primary key,
  problem_id  bigint not null references problem_reports (id) on delete cascade,
  autor       text,
  texto       text not null,
  status      text not null default 'pendente' check (status in ('pendente', 'aprovado', 'rejeitado')),
  created_at  timestamptz not null default now()
);

create index if not exists problem_comments_problem_idx on problem_comments (problem_id, created_at);
create index if not exists problem_comments_status_idx on problem_comments (status, created_at);

-- Quem quer ser avisado quando o problema virar caso.
create table if not exists problem_follows (
  problem_id  bigint not null references problem_reports (id) on delete cascade,
  email       text not null,
  created_at  timestamptz not null default now(),
  primary key (problem_id, email)
);
