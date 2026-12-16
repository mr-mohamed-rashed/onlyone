-- Optional SQL migration for full multi-user real-time bidding in Supabase
-- Run this in Supabase SQL Editor if you want server-side persistent bids across all browsers.

create table if not exists public.bids (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  bidder_name text not null default 'مزايد',
  amount numeric not null,
  created_at timestamptz not null default now()
);

create index if not exists bids_product_id_amount_idx on public.bids (product_id, amount desc);

alter table public.bids enable row level security;

create policy "Anyone can view bids"
  on public.bids for select
  using (true);

create policy "Authenticated or guest users can place bids"
  on public.bids for insert
  with check (amount > 0);
