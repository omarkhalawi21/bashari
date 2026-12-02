-- Hassad counter menu — run once in Supabase → SQL Editor.
-- Safe to re-run: everything is "if not exists" / "or replace".

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id            uuid primary key default gen_random_uuid(),
  name_ar       text not null,
  name_en       text not null,
  accent        text not null default 'maroon' check (accent in ('navy','red','maroon','copper')),
  illustration  text not null default 'cup' check (illustration in ('cup','glass','dripper','bag','plate')),
  sort          int  not null default 0,
  hidden        boolean not null default false,
  updated_at    timestamptz not null default now()
);

create table if not exists public.items (
  id              uuid primary key default gen_random_uuid(),
  category_id     uuid not null references public.categories(id) on delete restrict,
  name_ar         text not null,
  name_en         text not null,
  description_ar  text not null default '',
  description_en  text not null default '',
  price_halalas   int  not null check (price_halalas >= 0),   -- 1 SAR = 100
  size_ar         text,
  size_en         text,
  color           text not null default '#F2B233' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  photo_url       text,
  photo_kind      text check (photo_kind in ('cutout','photo')),
  photo_zoom      real not null default 1.15,
  photo_x         real not null default 50,
  photo_y         real not null default 50,
  sold_out_on     date,          -- sold out while this equals today's date in Riyadh
  details         jsonb,         -- { origin:{ar,en}, process:{ar,en}, notes:[{ar,en}] }
  sort            int  not null default 0,
  foodics_id      text,
  updated_at      timestamptz not null default now()
);

-- Sub-categories (e.g. V60 › Classic / Fruity / Premium) point at their parent.
alter table public.categories add column if not exists parent_id uuid references public.categories(id) on delete restrict;

create index if not exists items_category_sort on public.items (category_id, sort);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists categories_touch on public.categories;
create trigger categories_touch before update on public.categories for each row execute function public.touch_updated_at();
drop trigger if exists items_touch on public.items;
create trigger items_touch before update on public.items for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Who may edit: only accounts listed here (added in setup step 4).
-- Even if someone creates an account, they cannot change the menu.
-- ---------------------------------------------------------------------------

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

alter table public.categories enable row level security;
alter table public.items      enable row level security;
alter table public.admins     enable row level security;

drop policy if exists "menu is public" on public.categories;
create policy "menu is public" on public.categories for select using (true);
drop policy if exists "admins edit" on public.categories;
create policy "admins edit" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "menu is public" on public.items;
create policy "menu is public" on public.items for select using (true);
drop policy if exists "admins edit" on public.items;
create policy "admins edit" on public.items for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admins see admins" on public.admins;
create policy "admins see admins" on public.admins for select using (public.is_admin());

-- Explicit API access. New Supabase projects may not expose new tables to the
-- Data API automatically, so grant it here. Row Level Security above still
-- decides what each role can actually read or change.
grant usage on schema public to anon, authenticated;
grant select on public.categories, public.items to anon, authenticated;
grant insert, update, delete on public.categories, public.items to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Photo storage: public read, admin write.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-photos', 'menu-photos', true, 5242880, array['image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/webp'];

drop policy if exists "menu photos are public" on storage.objects;
create policy "menu photos are public" on storage.objects for select using (bucket_id = 'menu-photos');
drop policy if exists "admins upload menu photos" on storage.objects;
create policy "admins upload menu photos" on storage.objects for insert with check (bucket_id = 'menu-photos' and public.is_admin());
drop policy if exists "admins update menu photos" on storage.objects;
create policy "admins update menu photos" on storage.objects for update using (bucket_id = 'menu-photos' and public.is_admin());
drop policy if exists "admins delete menu photos" on storage.objects;
create policy "admins delete menu photos" on storage.objects for delete using (bucket_id = 'menu-photos' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Live updates to the branch iPads.
-- ---------------------------------------------------------------------------

do $$ begin
  alter publication supabase_realtime add table public.categories;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null; end $$;
