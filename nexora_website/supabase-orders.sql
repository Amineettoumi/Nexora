-- ================================================================
-- NEXORA — commandes et création atomique
-- ================================================================
-- Ordre : après supabase-setup.sql (ou migration + supabase-admin.sql).
-- Relançable sans supprimer les commandes existantes.
-- Unité monétaire : millièmes TND entiers (1 TND = 1000).
-- Livraison : 8000 millièmes; gratuite à partir de 300000 millièmes.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  owner_id uuid not null references auth.users(id),
  attempt_id uuid not null,
  created_at timestamptz not null default now(),
  products_snapshot jsonb not null check (jsonb_typeof(products_snapshot) = 'array'),
  delivery_address jsonb not null check (jsonb_typeof(delivery_address) = 'object'),
  payment_method text not null check (payment_method in ('simulated_card', 'cash_on_delivery', 'bank_transfer_demo')),
  subtotal_millis bigint not null check (subtotal_millis >= 0),
  shipping_millis bigint not null check (shipping_millis >= 0),
  total_millis bigint not null check (total_millis >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled')),
  request_fingerprint text not null,
  unique (owner_id, attempt_id)
);

alter table public.orders add column if not exists request_fingerprint text;
-- Maintient le script relançable même si une ancienne colonne générée existe.
do $$
declare
  v_generated text;
begin
  select is_generated into v_generated
  from information_schema.columns
  where table_schema = 'public' and table_name = 'orders' and column_name = 'request_fingerprint';
  if v_generated is distinct from 'NEVER' then
    alter table public.orders drop column request_fingerprint;
    alter table public.orders add column request_fingerprint text;
  end if;
end;
$$;

update public.orders set request_fingerprint = md5(owner_id::text || ':' || attempt_id::text)
where request_fingerprint is null;
alter table public.orders alter column request_fingerprint set not null;

comment on column public.orders.request_fingerprint is
  'Empreinte des paramètres de la tentative idempotente; l''unicité est portée par (owner_id, attempt_id).';

alter table public.orders enable row level security;

revoke all on table public.orders from anon, authenticated;
grant select on table public.orders to authenticated;

drop policy if exists "orders_owner_read" on public.orders;
drop policy if exists "orders_admin_read" on public.orders;
create policy "orders_owner_read" on public.orders
  for select to authenticated using (owner_id = auth.uid());
create policy "orders_admin_read" on public.orders
  for select to authenticated using (public.is_admin());

create or replace function public.create_demo_order(
  p_attempt_id uuid,
  p_items jsonb,
  p_delivery_address jsonb,
  p_payment_method text,
  p_expected_total_millis bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_existing public.orders%rowtype;
  v_fingerprint text;
  v_subtotal bigint := 0;
  v_shipping bigint := 8000;
  v_total bigint;
  v_snapshot jsonb := '[]'::jsonb;
  v_reference text;
  v_product record;
  v_quantity bigint;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception using errcode='42501', message='Authentication required';
  end if;
  if p_attempt_id is null then
    raise exception using errcode='22023', message='attempt_id is required';
  end if;
  if jsonb_typeof(p_items) is distinct from 'array'
     or jsonb_array_length(p_items) = 0 then
    raise exception using errcode='22023', message='items must be a non-empty JSON array';
  end if;
  if jsonb_typeof(p_delivery_address) is distinct from 'object' then
    raise exception using errcode='22023', message='delivery_address must be a JSON object';
  end if;
  if p_payment_method not in ('simulated_card', 'cash_on_delivery', 'bank_transfer_demo') then
    raise exception using errcode='22023', message='Invalid payment method';
  end if;
  if p_expected_total_millis is null or p_expected_total_millis < 0 then
    raise exception using errcode='22023', message='expected_total_millis is required';
  end if;

  v_fingerprint := md5(jsonb_build_object(
    'attempt_id', p_attempt_id,
    'items', p_items,
    'delivery_address', p_delivery_address,
    'payment_method', p_payment_method
  )::text);

  select * into v_existing
  from public.orders o
  where o.owner_id = v_uid and o.attempt_id = p_attempt_id;
  if found then
    if v_existing.request_fingerprint <> v_fingerprint then
      raise exception using errcode='P0001', message='attempt_id is already used with different order parameters';
    end if;
    return jsonb_build_object(
      'id', v_existing.id, 'reference', v_existing.reference,
      'subtotal_millis', v_existing.subtotal_millis,
      'shipping_millis', v_existing.shipping_millis,
      'total_millis', v_existing.total_millis,
      'status', v_existing.status, 'idempotent', true
    );
  end if;

  for v_product in
    with input as (
      select value->>'product_id' as product_id,
             case when (value->>'quantity') ~ '^[0-9]+$'
                  then (value->>'quantity')::numeric
                  else null end as quantity
      from jsonb_array_elements(p_items)
    ), grouped as (
      select product_id, sum(quantity) as quantity
      from input
      group by product_id
      having sum(quantity) is not null and sum(quantity) <= 2147483647
    )
    select p.id, p.name, p.price_millis, p.image,
           coalesce(g.quantity, 0)::bigint as quantity
    from grouped g
    join public.products p on p.id = g.product_id
    where p.available
    order by p.id
  loop
    if v_product.quantity <= 0 or v_product.quantity > 2147483647 then
      raise exception using errcode='22023', message='Invalid product quantity';
    end if;
    v_quantity := v_product.quantity;
    v_subtotal := v_subtotal + (v_product.price_millis * v_quantity);
    v_snapshot := v_snapshot || jsonb_build_object(
      'product_id', v_product.id,
      'name', v_product.name,
      'unit_price_millis', v_product.price_millis,
      'quantity', v_quantity,
      'line_total_millis', v_product.price_millis * v_quantity,
      'image', v_product.image
    );
  end loop;

  if (select count(*) from (
       select value->>'product_id' as product_id,
              case when (value->>'quantity') ~ '^[0-9]+$'
                   then (value->>'quantity')::numeric else null end as quantity
       from jsonb_array_elements(p_items)
     ) i where quantity is null or quantity <= 0) > 0 then
    raise exception using errcode='22023', message='Every quantity must be a positive integer';
  end if;

  if (select count(distinct value->>'product_id') from jsonb_array_elements(p_items))
     <> jsonb_array_length(v_snapshot) then
    raise exception using errcode='P0002', message='One or more products are unknown, unavailable, or duplicate after validation';
  end if;

  if v_subtotal <= 0 then
    raise exception using errcode='P0002', message='No available products were found';
  end if;

  if v_subtotal >= 300000 then v_shipping := 0; end if;
  v_total := v_subtotal + v_shipping;

  if p_expected_total_millis <> v_total then
    raise exception using errcode='P0001',
      message='Expected total does not match current database total. Prices may have changed.';
  end if;

  v_reference := 'NX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

  insert into public.orders
    (reference, owner_id, attempt_id, created_at, products_snapshot,
     delivery_address, payment_method, subtotal_millis, shipping_millis,
    total_millis, status, request_fingerprint)
  values
    (v_reference, v_uid, p_attempt_id, now(), v_snapshot,
     p_delivery_address, p_payment_method, v_subtotal, v_shipping,
    v_total, 'pending', v_fingerprint);

  return jsonb_build_object(
    'id', (select id from public.orders where owner_id=v_uid and attempt_id=p_attempt_id),
    'reference', v_reference, 'subtotal_millis', v_subtotal,
    'shipping_millis', v_shipping, 'total_millis', v_total,
    'status', 'pending', 'idempotent', false
  );
exception
  when unique_violation then
    select * into v_existing
    from public.orders o
    where o.owner_id = v_uid and o.attempt_id = p_attempt_id;
    if found then
      if v_existing.request_fingerprint <> v_fingerprint then
        raise exception using errcode='P0001', message='attempt_id is already used with different order parameters';
      end if;
      return jsonb_build_object(
        'id', v_existing.id, 'reference', v_existing.reference,
        'subtotal_millis', v_existing.subtotal_millis,
        'shipping_millis', v_existing.shipping_millis,
        'total_millis', v_existing.total_millis,
        'status', v_existing.status, 'idempotent', true
      );
    end if;
    raise;
end;
$$;

revoke execute on function public.create_demo_order(uuid, jsonb, jsonb, text, bigint) from public;
revoke execute on function public.create_demo_order(uuid, jsonb, jsonb, text, bigint) from anon;
grant execute on function public.create_demo_order(uuid, jsonb, jsonb, text, bigint) to authenticated;
