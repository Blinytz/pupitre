-- Tables du Pupitre dans le Supabase Éclats (déjà exécuté le 28 décembre 2026).
create table if not exists public.pupitre_etat (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  etat jsonb not null, updated_at timestamptz not null default now());
alter table public.pupitre_etat enable row level security;
create policy pupitre_etat_proprio on public.pupitre_etat for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.pupitre_etat from anon;
grant select, insert, update on public.pupitre_etat to authenticated;

create table if not exists public.pupitre_chaines (
  question_id text primary key, chaine text not null, maj timestamptz not null default now());
alter table public.pupitre_chaines enable row level security;
create policy pupitre_chaines_lecture on public.pupitre_chaines for select to authenticated using (true);
revoke all on public.pupitre_chaines from anon;
grant select on public.pupitre_chaines to authenticated;
