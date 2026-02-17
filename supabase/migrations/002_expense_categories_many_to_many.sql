-- Many-to-many: one expense can have multiple categories
-- Run after 001_initial.sql. Run in Supabase SQL Editor.

-- Step 1: Create junction table
create table if not exists public.expense_categories (
  expense_id uuid not null references public.expenses(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (expense_id, category_id)
);

create index if not exists idx_expense_categories_expense_id on public.expense_categories(expense_id);
create index if not exists idx_expense_categories_category_id on public.expense_categories(category_id);

-- Step 2: Backfill from existing expenses.category_id
insert into public.expense_categories (expense_id, category_id)
select id, category_id from public.expenses
where category_id is not null
on conflict (expense_id, category_id) do nothing;

-- Step 3: Drop old column and index
alter table public.expenses drop column if exists category_id;
drop index if exists public.idx_expenses_category_id;
