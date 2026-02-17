-- Expense Tracker: categories and expenses tables
-- Run this in Supabase SQL Editor or via Supabase CLI (supabase db push)

-- Categories: name + color (hex)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  color text not null,
  created_at timestamptz not null default now()
);

-- Expenses: amount, date, description, optional category
create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  amount numeric not null,
  date date not null,
  description text,
  category_id uuid references public.categories(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Optional: index for common queries
create index if not exists idx_expenses_date on public.expenses(date desc);
create index if not exists idx_expenses_category_id on public.expenses(category_id);
