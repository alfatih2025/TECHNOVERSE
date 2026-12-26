create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 80),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_name text not null check (char_length(project_name) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  project_type text not null check (project_type in ('circuit','robot','code','combined')),
  project_data jsonb not null check (
    jsonb_typeof(project_data) = 'object'
    and project_data ->> 'schemaVersion' = '1'
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists projects_user_updated_idx on public.projects(user_id, updated_at desc);

create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null check (char_length(lesson_id) between 1 and 120),
  status text not null check (status in ('in-progress','completed')),
  last_accessed_at timestamptz,
  completed_at timestamptz,
  assessment_score integer check (assessment_score between 0 and 100),
  assessment_attempts integer not null default 0 check (assessment_attempts >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key(user_id, lesson_id),
  check ((status = 'completed' and completed_at is not null) or status = 'in-progress')
);
create index if not exists lesson_progress_user_status_idx on public.lesson_progress(user_id, status);

create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  required_completed_lessons integer not null check (required_completed_lessons > 0)
);
insert into public.achievements(id,title,description,required_completed_lessons) values
  ('first-lesson','Langkah Pertama','Menyelesaikan pelajaran pertama.',1),
  ('five-lessons','Tekun Belajar','Menyelesaikan lima pelajaran.',5)
on conflict (id) do nothing;

create table if not exists public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key(user_id, achievement_id)
);
create index if not exists user_achievements_user_idx on public.user_achievements(user_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();
drop trigger if exists lesson_progress_set_updated_at on public.lesson_progress;
create trigger lesson_progress_set_updated_at before update on public.lesson_progress
for each row execute function public.set_updated_at();

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(coalesce(new.email,''),'@',1)))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute function public.create_profile_for_new_user();

create or replace function public.award_progress_achievements()
returns trigger language plpgsql security definer set search_path = public, pg_temp as $$
declare completed_count integer;
begin
  if new.status <> 'completed' then return new; end if;
  select count(*) into completed_count from public.lesson_progress
    where user_id = new.user_id and status = 'completed';
  insert into public.user_achievements(user_id, achievement_id)
    select new.user_id, a.id from public.achievements a
    where a.required_completed_lessons <= completed_count
    on conflict (user_id, achievement_id) do nothing;
  return new;
end;
$$;
drop trigger if exists lesson_progress_award_achievements on public.lesson_progress;
create trigger lesson_progress_award_achievements after insert or update of status on public.lesson_progress
for each row execute function public.award_progress_achievements();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists projects_select_own on public.projects;
create policy projects_select_own on public.projects for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists projects_insert_own on public.projects;
create policy projects_insert_own on public.projects for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists projects_update_own on public.projects;
create policy projects_update_own on public.projects for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists projects_delete_own on public.projects;
create policy projects_delete_own on public.projects for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists lesson_progress_select_own on public.lesson_progress;
create policy lesson_progress_select_own on public.lesson_progress for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists lesson_progress_insert_own on public.lesson_progress;
create policy lesson_progress_insert_own on public.lesson_progress for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists lesson_progress_update_own on public.lesson_progress;
create policy lesson_progress_update_own on public.lesson_progress for update to authenticated
using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists lesson_progress_delete_own on public.lesson_progress;
create policy lesson_progress_delete_own on public.lesson_progress for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists achievements_read_authenticated on public.achievements;
create policy achievements_read_authenticated on public.achievements for select to authenticated using (true);
drop policy if exists user_achievements_select_own on public.user_achievements;
create policy user_achievements_select_own on public.user_achievements for select to authenticated using (user_id = (select auth.uid()));
revoke insert, update, delete on public.user_achievements from anon, authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, update, delete on public.lesson_progress to authenticated;
grant select on public.achievements, public.user_achievements to authenticated;
revoke all on public.profiles, public.projects, public.lesson_progress, public.achievements, public.user_achievements from anon;
revoke insert, update, delete on public.achievements from authenticated;
