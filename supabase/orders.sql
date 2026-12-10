-- Run this once in Supabase Dashboard -> SQL Editor.
-- Creates the table that stores guest orders placed on the website.
-- Visitors can only INSERT orders; they cannot read, change or delete them.
-- You view orders in Supabase -> Table Editor -> orders.

create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  order_ref      text not null unique,
  customer_name  text not null,
  phone          text not null,
  email          text,
  address        text not null,
  city           text not null,
  notes          text,
  payment_method text not null,
  items          jsonb not null,
  subtotal       numeric not null,
  delivery_fee   numeric,
  total          numeric not null,
  status         text not null default 'new'
);

alter table public.orders enable row level security;

drop policy if exists "Anyone can place an order" on public.orders;
create policy "Anyone can place an order"
  on public.orders for insert
  to anon, authenticated
  with check (status = 'new');
