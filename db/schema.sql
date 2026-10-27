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
