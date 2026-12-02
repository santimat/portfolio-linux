-- Tabla de récords para Stack Game (Top 10 global)
-- Ejecutá este script en el SQL Editor de tu proyecto en Supabase.

create table if not exists public.stack_scores (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 24),
  score integer not null check (score between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Un único récord por nombre (case-insensitive) para evitar duplicados en el Top 10
create unique index if not exists stack_scores_name_lower_idx
  on public.stack_scores (lower(name));

-- Índice para consultar el Top 10 al instante
create index if not exists stack_scores_top_idx
  on public.stack_scores (score desc, updated_at asc);

-- Habilitamos RLS (el endpoint /api/stack-scores usa SUPABASE_SERVICE_ROLE_KEY)
alter table public.stack_scores enable row level security;
