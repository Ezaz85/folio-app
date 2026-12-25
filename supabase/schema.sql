-- ============================================================================
-- Folio (ফোলিও) — Idempotent Supabase PostgreSQL Schema & Strict RLS
-- Run in Supabase SQL Editor. Safe to re-run without destroying data.
-- ============================================================================

create extension if not exists "pgcrypto";

-- Generic updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. user_settings
create table if not exists public.user_settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  lang text not null default 'bn' check (lang in ('bn', 'en')),
  numeral_mode text not null default 'en' check (numeral_mode in ('en', 'bn')),
  overall_monthly_budget numeric(12, 2) not null default 0 check (overall_monthly_budget >= 0),
  last_backup_at timestamptz null,
  nightly_reminder_enabled boolean not null default true,
  nightly_reminder_time text not null default '21:00',
  updated_at timestamptz not null default timezone('utc', now())
);

-- 2. wallets
create table if not exists public.wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  code text not null check (code in ('cash', 'bkash', 'nagad', 'bank')),
  opening_balance numeric(12, 2) not null default 0,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, code)
);

-- 3. budgets
create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category_code text not null check (category_code in ('food', 'transport', 'bills', 'shopping', 'health', 'adda', 'savings', 'others')),
  monthly_limit numeric(12, 2) not null default 0 check (monthly_limit >= 0),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, category_code)
);

-- 4. recurring_rules
create table if not exists public.recurring_rules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  type text not null check (type in ('expense', 'income')),
  amount numeric(12, 2) not null check (amount > 0),
  category_code text null check (category_code is null or category_code in ('food', 'transport', 'bills', 'shopping', 'health', 'adda', 'savings', 'others')),
  tag text null check (tag is null or tag in ('essential', 'optional')),
  wallet_code text not null check (wallet_code in ('cash', 'bkash', 'nagad', 'bank')),
  source text null,
  frequency text not null check (frequency in ('weekly', 'monthly')),
  day_of_period integer not null check (day_of_period >= 0 and day_of_period <= 31),
  mode text not null default 'auto' check (mode in ('auto', 'confirm')),
  is_active boolean not null default true,
  last_processed_date date null,
  skipped_periods text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- 5. transactions
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  type text not null check (type in ('expense', 'income', 'transfer')),
  amount numeric(12, 2) not null check (amount > 0),
  category_code text null check (category_code is null or category_code in ('food', 'transport', 'bills', 'shopping', 'health', 'adda', 'savings', 'others')),
  tag text null check (tag is null or tag in ('essential', 'optional')),
  wallet_code text not null check (wallet_code in ('cash', 'bkash', 'nagad', 'bank')),
  to_wallet_code text null check (to_wallet_code is null or to_wallet_code in ('cash', 'bkash', 'nagad', 'bank')),
  source text null,
  note text null,
  is_auto boolean not null default false,
  rule_id uuid null references public.recurring_rules(id) on delete set null,
  dedupe_key text null,
  occurred_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, dedupe_key)
);

-- Indexes for fast queries
create index if not exists idx_wallets_user on public.wallets(user_id);
create index if not exists idx_budgets_user on public.budgets(user_id);
create index if not exists idx_rules_user_active on public.recurring_rules(user_id, is_active);
create index if not exists idx_tx_user_occurred on public.transactions(user_id, occurred_at desc);
create index if not exists idx_tx_user_wallet on public.transactions(user_id, wallet_code);

-- updated_at triggers (idempotent drop + create)
drop trigger if exists trg_user_settings_updated_at on public.user_settings;
create trigger trg_user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_wallets_updated_at on public.wallets;
create trigger trg_wallets_updated_at
  before update on public.wallets
  for each row execute function public.set_updated_at();

drop trigger if exists trg_budgets_updated_at on public.budgets;
create trigger trg_budgets_updated_at
  before update on public.budgets
  for each row execute function public.set_updated_at();

drop trigger if exists trg_recurring_rules_updated_at on public.recurring_rules;
create trigger trg_recurring_rules_updated_at
  before update on public.recurring_rules
  for each row execute function public.set_updated_at();

drop trigger if exists trg_transactions_updated_at on public.transactions;
create trigger trg_transactions_updated_at
  before update on public.transactions
  for each row execute function public.set_updated_at();

-- Enable Row Level Security (RLS) on ALL tables
alter table public.user_settings enable row level security;
alter table public.wallets enable row level security;
alter table public.budgets enable row level security;
alter table public.recurring_rules enable row level security;
alter table public.transactions enable row level security;

-- Helper macro via DO block for clean idempotent policies per table
do $$
declare
  tbl text;
begin
  foreach tbl in array array['user_settings', 'wallets', 'budgets', 'recurring_rules', 'transactions']
  loop
    execute format('drop policy if exists "%s_select_own" on public.%I', tbl, tbl);
    execute format('create policy "%s_select_own" on public.%I for select using (auth.uid() = user_id)', tbl, tbl);

    execute format('drop policy if exists "%s_insert_own" on public.%I', tbl, tbl);
    execute format('create policy "%s_insert_own" on public.%I for insert with check (auth.uid() = user_id)', tbl, tbl);

    execute format('drop policy if exists "%s_update_own" on public.%I', tbl, tbl);
    execute format('create policy "%s_update_own" on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', tbl, tbl);

    execute format('drop policy if exists "%s_delete_own" on public.%I', tbl, tbl);
    execute format('create policy "%s_delete_own" on public.%I for delete using (auth.uid() = user_id)', tbl, tbl);
  end loop;
end
$$;
