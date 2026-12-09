-- Placar global do Wraeclast Survivors (Supabase)
-- Cole este script em: Supabase > SQL Editor > New query > Run

create table if not exists public.scores (
  id          bigint generated always as identity primary key,
  name        text    not null check (char_length(name) between 1 and 10),
  score       integer not null check (score >= 0 and score < 100000000),
  cls         text    not null check (cls in ('witch','marauder','ranger','duelist','templar','shadow')),
  mode        text    not null check (mode in ('campaign','map','daily','atlas')),
  title       text    not null default '' check (char_length(title) <= 30),
  time        integer not null check (time >= 0),
  kills       integer not null check (kills >= 0),
  created_at  timestamptz not null default now()
);

-- Qualquer pessoa pode ler o placar e enviar um recorde; ninguém pode editar nem apagar pela API.
alter table public.scores enable row level security;
drop policy if exists "ler placar" on public.scores;
drop policy if exists "enviar recorde" on public.scores;
create policy "ler placar"     on public.scores for select using (true);
create policy "enviar recorde" on public.scores for insert with check (true);

-- Mantém só os 10 melhores: quando entra um recorde maior, o último sai.
create or replace function public.keep_top10() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.scores
  where id not in (select id from public.scores order by score desc, created_at asc limit 10);
  return null;
end $$;

drop trigger if exists scores_top10 on public.scores;
create trigger scores_top10 after insert on public.scores
for each statement execute function public.keep_top10();
