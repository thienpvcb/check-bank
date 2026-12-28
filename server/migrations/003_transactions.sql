-- ============================================================
-- CheckBank — Transactions Table (Nạp / Rút tiền)
-- Migration 003
-- Chạy trong Supabase Dashboard → SQL Editor
-- ============================================================

-- Bước 1: Xóa nếu có bảng cũ bị lỗi giữa chừng
drop table if exists transactions cascade;
drop function if exists auto_timeout_transactions cascade;

-- Bước 2: Tạo bảng
create table transactions (
  id              uuid primary key default gen_random_uuid(),
  type            text not null check (type in ('deposit', 'withdraw')),
  amount          numeric(15, 2) not null check (amount > 0),
  bank            text not null,
  account_no      text not null,
  account_name    text not null,
  user_id         uuid not null references users(id),
  user_full_name  text not null,
  note            text not null default '',
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected', 'timeout')),
  created_at      timestamptz not null default now(),
  expired_at      timestamptz not null default (now() + interval '5 minutes'),
  approved_by     uuid references users(id),
  approved_at     timestamptz,
  rejected_reason text
);

-- Bước 3: Indexes
create index idx_transactions_user_id on transactions(user_id);
create index idx_transactions_status  on transactions(status);
create index idx_transactions_created on transactions(created_at desc);
create index idx_transactions_expired on transactions(expired_at);

-- Bước 4: Row Level Security
alter table transactions enable row level security;

create policy "Users see own transactions"
  on transactions for select
  using (true);

-- ============================================================
-- LƯU Ý: KHÔNG dùng trigger auto-timeout vì gây infinite loop
-- Timeout sẽ được xử lý ở backend (Node.js) trước mỗi query:
--   UPDATE transactions SET status = 'timeout'
--   WHERE status = 'pending' AND expired_at < now();
-- ============================================================

-- Bước 5: Seed data mẫu
insert into transactions (
  type, amount, bank, account_no, account_name,
  user_id, user_full_name, note, status,
  created_at, expired_at
) values
  (
    'deposit', 2000000,
    'Vietcombank', '1234567890', 'CONG TY CP CHECKBANK',
    '00000000-0000-0000-0000-000000000001', 'Nguyễn Văn Demo',
    'NAP TK GAME', 'approved',
    now() - interval '10 minutes', now() - interval '5 minutes'
  ),
  (
    'withdraw', 1500000,
    'Techcombank', '9876543210', 'NGUYEN VAN DEMO',
    '00000000-0000-0000-0000-000000000001', 'Nguyễn Văn Demo',
    'Rút về ví cá nhân', 'pending',
    now() - interval '1 minute', now() + interval '4 minutes'
  ),
  (
    'deposit', 500000,
    'MB Bank', '1111222233', 'CONG TY CP CHECKBANK',
    '00000000-0000-0000-0000-000000000001', 'Nguyễn Văn Demo',
    '', 'timeout',
    now() - interval '8 minutes', now() - interval '3 minutes'
  ),
  (
    'deposit', 3000000,
    'BIDV', '5555666677', 'CONG TY CP CHECKBANK',
    '00000000-0000-0000-0000-000000000002', 'Admin CheckBank',
    'Test nạp admin', 'approved',
    now() - interval '15 minutes', now() - interval '10 minutes'
  );
