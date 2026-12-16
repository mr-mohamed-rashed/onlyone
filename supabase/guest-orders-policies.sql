drop policy if exists "Guests can create orders" on public.orders;
create policy "Guests can create orders"
on public.orders for insert
to anon, authenticated
with check (true);

drop policy if exists "Guests can create order items" on public.order_items;
create policy "Guests can create order items"
on public.order_items for insert
to anon, authenticated
with check (
  exists (
    select 1
    from public.orders
    where orders.id = order_items.order_id
  )
);

drop policy if exists "Users can read own guest-compatible orders" on public.orders;
create policy "Users can read own guest-compatible orders"
on public.orders for select
to authenticated
using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Admins read all guest-compatible orders" on public.orders;
create policy "Admins read all guest-compatible orders"
on public.orders for select
to authenticated
using (public.is_admin());

drop policy if exists "Admins read all order items" on public.order_items;
create policy "Admins read all order items"
on public.order_items for select
to authenticated
using (public.is_admin());
