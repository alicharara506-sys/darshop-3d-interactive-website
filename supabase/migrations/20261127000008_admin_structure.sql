-- Admin panel structure (2026-11-27). Run AFTER 20261126000007_admin_v2.sql. Safe to run more than once.
-- 1. Departments and sub-categories: any department can have sub-categories (categories.parent).
-- 2. Orders taken by staff (WhatsApp chat, phone, in the shop) go into the same orders list,
--    with their source, through staff_create_order().
-- 3. orders.source lets the WhatsApp alert skip orders staff typed in themselves.

-- ---------- 1. categories ----------
-- "Tools" becomes a real department row; TOTAL's 11 categories stay its sub-categories.
insert into public.categories (id, sort, name_en, name_fr, name_ar, parent, coming_soon)
values ('tools', -1, 'Tools', 'Outillage', 'العدّة', null, false)
on conflict (id) do update set parent = null;

-- A sub-category must point at a department (a category with no parent), never at itself.
create or replace function public.check_category_parent() returns trigger
language plpgsql as $$
begin
  if new.parent is not null then
    if new.parent = new.id then raise exception 'CATEGORY_OWN_PARENT' using errcode = '22023'; end if;
    if not exists (select 1 from public.categories where id = new.parent and parent is null) then
      raise exception 'PARENT_MUST_BE_A_DEPARTMENT' using errcode = '22023';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists categories_parent_check on public.categories;
create trigger categories_parent_check before insert or update on public.categories
  for each row execute function public.check_category_parent();

-- Staff can delete a category only when no product uses it (the product foreign key enforces it).

-- ---------- 2. where an order came from ----------
alter table public.orders add column if not exists source text not null default 'website';
do $$ begin
  alter table public.orders add constraint orders_source_check check (source in ('website', 'whatsapp', 'phone', 'shop'));
exception when duplicate_object then null; end $$;
alter table public.orders add column if not exists created_by uuid references auth.users(id);

-- ---------- 3. staff_create_order ----------
-- Input: { "name", "phone", "fulfilment": "delivery"|"pickup", "address", "payment": "whatsapp"|"whish",
--          "notes", "lang", "source": "whatsapp"|"phone"|"shop", "status", "payment_status",
--          "delivery_fee", "items": [{ "id", "qty", "price" (optional, staff may set the agreed price) }] }
-- Output: { "id", "ref" }. Only staff can call it.
create or replace function public.staff_create_order(p jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_ref      text;
  v_sub      numeric(10,2) := 0;
  v_fulfil   text := coalesce(p->>'fulfilment', 'delivery');
  v_pay      text := coalesce(p->>'payment', 'whatsapp');
  v_line     record;
  v_n        int := 0;
begin
  if not public.is_staff() then raise exception 'NOT_STAFF' using errcode = '42501'; end if;
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') = 0 then
    raise exception 'ORDER_EMPTY' using errcode = '22023';
  end if;

  loop
    v_ref := 'DAR-' || to_char(now() at time zone 'Asia/Beirut', 'YYMMDD') || '-' || upper(substr(md5(gen_random_uuid()::text), 1, 4));
    exit when not exists (select 1 from orders where ref = v_ref);
  end loop;

  insert into orders (ref, customer_name, customer_phone, fulfilment, address, payment_method, notes, lang, subtotal_usd,
                      status, payment_status, delivery_fee_usd, source, created_by)
  values (v_ref, trim(p->>'name'), trim(coalesce(p->>'phone', '')), v_fulfil, nullif(trim(coalesce(p->>'address', '')), ''), v_pay,
          nullif(trim(coalesce(p->>'notes', '')), ''), coalesce(p->>'lang', 'en'), 0,
          coalesce(p->>'status', 'confirmed'), coalesce(p->>'payment_status', 'unpaid'),
          case when v_fulfil = 'pickup' then 0 else coalesce((p->>'delivery_fee')::numeric, 5) end,
          coalesce(p->>'source', 'whatsapp'), auth.uid())
  returning id into v_order_id;

  for v_line in
    select pr.id, pr.name, pr.code,
           coalesce(nullif(it->>'price', '')::numeric, pr.price_usd) as price,
           least(greatest((it->>'qty')::int, 1), 999) as qty
    from jsonb_array_elements(p->'items') it
    join products pr on pr.id = it->>'id'
  loop
    insert into order_items (order_id, product_id, name, code, unit_price_usd, qty)
    values (v_order_id, v_line.id, v_line.name, v_line.code, v_line.price, v_line.qty);
    v_sub := v_sub + v_line.price * v_line.qty;
    v_n := v_n + 1;
  end loop;
  if v_n = 0 then raise exception 'NO_VALID_PRODUCTS' using errcode = '22023'; end if;

  update orders set subtotal_usd = v_sub where id = v_order_id;
  return jsonb_build_object('id', v_order_id, 'ref', v_ref);
end;
$$;
revoke all on function public.staff_create_order(jsonb) from public, anon;
grant execute on function public.staff_create_order(jsonb) to authenticated;

-- Staff can also fix the items of an order (quantity, remove a line).
do $$ begin
  create policy "staff edit order items" on public.order_items for all to authenticated using (public.is_staff()) with check (public.is_staff());
exception when duplicate_object then null; end $$;
