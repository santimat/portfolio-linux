-- Tabla de récords para los juegos del portfolio (Top 10 global por juego)
-- Ejecutá este script en el SQL Editor de tu proyecto en Supabase.

create table if not exists public.stack_scores (
  id uuid primary key default gen_random_uuid(),
  game text not null default 'stack-game' check (char_length(trim(game)) between 2 and 40),
  name text not null check (char_length(trim(name)) between 2 and 24),
  score integer not null check (score between 1 and 1000000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Un único récord por jugador por juego (case-insensitive)
create unique index if not exists stack_scores_game_name_lower_idx
  on public.stack_scores (game, lower(name));

-- Índice para consultar el Top 10 por juego al instante
create index if not exists stack_scores_game_top_idx
  on public.stack_scores (game, score desc, updated_at asc);

-- Habilitamos RLS (el endpoint /api/stack-scores usa SUPABASE_SERVICE_ROLE_KEY)
alter table public.stack_scores enable row level security;
