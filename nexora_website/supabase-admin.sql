-- ================================================================
-- NEXORA — attribution manuelle du rôle ADMIN
-- ================================================================
-- À exécuter UNIQUEMENT dans le SQL Editor de Supabase (Dashboard).
-- Jamais depuis le navigateur, une Edge Function ou du JavaScript client.
-- 1) Identifier l'utilisateur dans Authentication > Users et copier son UUID.
-- 2) Remplacer ci-dessous le texte VOTRE-UUID, puis exécuter UNE FOIS.
-- 3) Tout utilisateur absent de user_roles est un client; 'client' peut
--    aussi être enregistré explicitement, mais le rôle n'est pas obligatoire.

begin;

insert into public.user_roles (user_id, role)
values ('VOTRE-UUID'::uuid, 'admin')
on conflict (user_id) do update set role = excluded.role;

-- Affiche l'utilisateur auquel le rôle vient d'être attribué.
select u.id, u.email, r.role
from auth.users u
join public.user_roles r on r.user_id = u.id
where u.id = 'VOTRE-UUID'::uuid;

commit;
