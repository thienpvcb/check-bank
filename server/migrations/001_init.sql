-- ============================================================
-- CheckBank — Initial Schema (Users only)
-- Chạy file này trong Supabase Dashboard → SQL Editor
-- ============================================================

-- ── Users ────────────────────────────────────────────────────
create table if not exists users (
  id              uuid primary key default gen_random_uuid(),
  username        text unique not null,
  password_hash   text not null,
  full_name       text not null,
  email           text unique not null,
  avatar          text not null default '',
  role            text not null default 'user' check (role in ('user', 'admin')),
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Seed users (password: demo123, admin123)
-- demo / demo123
-- admin / admin123
insert into users (id, username, password_hash, full_name, email, avatar, role)
values
  ('00000000-0000-0000-0000-000000000001',
   'demo', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
   'Nguyễn Văn Demo', 'demo@checkbank.vn', 'ND', 'user'),
  ('00000000-0000-0000-0000-000000000002',
   'admin', '$2a$10$wF.vKyVPfBhsv6mF9X/c.OTQAKLIlG7O2ywuOhJJ3PL6g7Gt6.G7G',
   'Admin CheckBank', 'admin@checkbank.vn', 'AD', 'admin')
on conflict (username) do nothing;

-- ── Row Level Security ───────────────────────────────────────
alter table users enable row level security;
-- service_role bypasses RLS automatically
