-- ================================================================
-- NEXORA — initialisation Supabase (BASE NEUVE UNIQUEMENT)
-- ================================================================
-- Ordre d'exécution obligatoire :
--   1) Supabase Auth doit déjà être configuré sur le projet.
--   2) Exécuter CE FICHIER dans SQL Editor sur une base vide.
--   3) Puis exécuter supabase-admin.sql pour choisir un administrateur.
--   4) Enfin exécuter supabase-orders.sql.
--
-- ATTENTION : ce fichier crée les tables et leur structure. Il n'est
-- pas prévu pour mettre à jour une base dans laquelle elles existent déjà.
-- Pour une base existante, utiliser supabase-products-migration.sql.
-- Ne pas le modifier à la légère ; les contraintes du catalogue suivent les
-- catégories réelles utilisées par l'application : digital, gaming et pc.

create extension if not exists pgcrypto;

create table if not exists public.products (
  id text primary key check (length(id) between 1 and 100),
  name text not null check (length(name) between 1 and 200),
  category text not null check (category in ('digital', 'gaming', 'pc')),
  category_label text not null,
  description text not null check (length(description) between 1 and 1000),
  price_millis bigint not null check (price_millis >= 0),
  image text check (image is null or length(image) between 1 and 500),
  characteristics jsonb not null default '[]'::jsonb
    check (jsonb_typeof(characteristics) = 'array'),
  available boolean not null default true,
  created_at timestamptz not null default now()
);

comment on column public.products.price_millis is
  'Prix entier en millièmes TND (1 TND = 1000).';

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'client'))
);

alter table public.products enable row level security;
alter table public.user_roles enable row level security;

drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select to anon, authenticated using (true);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles r
    where r.user_id = auth.uid()
      and r.role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.is_admin() from anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "products_admin_insert" on public.products;
drop policy if exists "products_admin_update" on public.products;
drop policy if exists "products_admin_delete" on public.products;
create policy "products_admin_insert" on public.products
  for insert to authenticated with check (public.is_admin());
create policy "products_admin_update" on public.products
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "products_admin_delete" on public.products
  for delete to authenticated using (public.is_admin());

-- Les rôles ne sont jamais gérés depuis le navigateur. Seule la lecture de
-- son propre rôle est autorisée pour l'application.
drop policy if exists "roles_self_read" on public.user_roles;
create policy "roles_self_read" on public.user_roles
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

revoke all on table public.products from anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

revoke all on table public.user_roles from anon, authenticated;
grant select on table public.user_roles to authenticated;

-- Catalogue réel de l'application. Prix illustratifs convertis en millièmes TND.
insert into public.products
  (id, name, category, category_label, description, price_millis, image, characteristics, available)
values
  ('game-pass', 'Game Pass Ultimate', 'digital', 'Digital product', 'A gaming subscription concept for your digital library.', 59000, 'assets/gamepass.jpg', '["Digital product demo","Sample price in TND","Instant-style delivery concept"]', true),
  ('steam-card', 'Steam Wallet Card', 'gaming', 'Gaming', 'Top up your wallet and discover your next game.', 35000, 'assets/steam.jpg', '["Digital code concept","Check region compatibility","Demo product"]', true),
  ('psn-card', 'PlayStation Store Card', 'gaming', 'Gaming', 'A little more credit for your next adventure.', 50000, 'assets/playstation.jpg', '["Digital card concept","Regional restrictions may apply","Demo product"]', true),
  ('keyboard', 'Mechanical Keyboard', 'pc', 'PC components', 'Tactile keys and a clean desk-ready design.', 189000, 'assets/keyboard.jpg', '["Mechanical-style keyboard","Wired USB concept","Demo specification"]', true),
  ('gpu', 'GeForce RTX Graphics Card', 'pc', 'PC components', 'A graphics upgrade for ambitious gaming builds.', 1299000, 'assets/rtx4080.jpg', '["Graphics card concept","Check compatibility before purchase","Demo specification"]', true),
  ('mouse', 'Wireless Gaming Mouse', 'pc', 'PC components', 'Lightweight control for work and play.', 119000, 'assets/Mouse.jpg', '["Wireless mouse concept","Ergonomic design","Demo specification"]', true),
  ('office-suite', 'Productivity Suite', 'digital', 'Digital product', 'A software bundle concept for your everyday workflow.', 79000, 'assets/office.jpg', '["Software listing concept","License terms must be verified","Demo product"]', true),
  ('headset', 'Gaming Headset', 'pc', 'PC components', 'A comfortable audio companion for long sessions.', 159000, 'assets/casque.jpg', '["Gaming headset concept","Microphone included in concept","Demo specification"]', true)
on conflict (id) do update set
  name = excluded.name,
  category = excluded.category,
  category_label = excluded.category_label,
  description = excluded.description,
  price_millis = excluded.price_millis,
  image = excluded.image,
  characteristics = excluded.characteristics,
  available = excluded.available;
