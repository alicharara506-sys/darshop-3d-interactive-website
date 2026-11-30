-- Flat $5 delivery anywhere in Lebanon (2026-11-26). Pickup stays free.
-- Every new delivery order gets delivery_fee_usd = 5 unless staff already set one,
-- so total_usd (subtotal + delivery fee) is right from the start.
-- NOT RUN YET: apply only after the owner approves.
create or replace function public.set_flat_delivery_fee()
returns trigger
language plpgsql
as $$
begin
  if new.fulfilment = 'delivery' and new.delivery_fee_usd is null then
    new.delivery_fee_usd := 5;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_flat_delivery_fee on public.orders;
create trigger orders_flat_delivery_fee
  before insert on public.orders
  for each row execute function public.set_flat_delivery_fee();
