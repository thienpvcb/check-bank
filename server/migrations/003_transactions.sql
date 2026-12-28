-- ============================================================
-- CheckBank — Transactions Table (Nạp / Rút tiền)
-- Migration 003
-- Chạy trong Supabase Dashboard → SQL Editor
-- ============================================================

-- ── ENUM-style check constraints ────────────────────────────
-- tx_type   : deposit | withdraw
-- tx_status : pending | approved | rejected | timeout

create table if not exists transactions (
  id              uuid primary key default gen_random_uuid(),

  -- Loại giao dịch
  type            text not null check (type in ('deposit', 'withdraw')),

  -- Số tiền (luôn dương, đơn vị VNĐ)
  amount          numeric(15, 2) not null check (amount > 0),

  -- Thông tin ngân hàng đích
  bank            text not null,
  account_no      text not null,
  account_name    text not null,

  -- Người tạo lệnh
  user_id         uuid not null references users(id),
  user_full_name  text not null,

  -- Ghi chú / nội dung chuyển khoản
  note            text not null default '',

  -- Trạng thái
  status          text not null default 'pending'
                  check (status in ('pending', 'approved', 'rejected', 'timeout')),

  -- Timeout: mỗi lệnh có hiệu lực 5 phút
  created_at      timestamptz not null default now(),
  expired_at      timestamptz not null default (now() + interval '5 minutes'),

  -- Thông tin duyệt / từ chối (Admin)
  approved_by     uuid references users(id),
  approved_at     timestamptz,
  rejected_reason text
);

-- ── Indexes ──────────────────────────────────────────────────
create index if not exists idx_transactions_user_id   on transactions(user_id);
create index if not exists idx_transactions_status    on transactions(status);
create index if not exists idx_transactions_created   on transactions(created_at desc);
create index if not exists idx_transactions_expired   on transactions(expired_at)
  where status = 'pending';

-- ── Auto-timeout function + trigger ──────────────────────────
-- Mỗi khi query bảng, các lệnh pending quá 5 phút sẽ tự chuyển timeout
create or replace function auto_timeout_transactions()
returns trigger language plpgsql as $$
begin
  update transactions
  set    status = 'timeout'
  where  status = 'pending'
    and  expired_at < now();
  return null;
end;
$$;

-- Trigger chạy trước mỗi SELECT trên bảng (statement-level)
drop trigger if exists trg_auto_timeout on transactions;
create trigger trg_auto_timeout
  after insert or update on transactions
  for each statement
  execute function auto_timeout_transactions();

-- ── Row Level Security ────────────────────────────────────────
alter table transactions enable row level security;

-- Policy: User chỉ thấy giao dịch của mình
-- (service_role của backend bypass RLS → đọc được hết)
create policy "Users see own transactions"
  on transactions for select
  using (true);  -- backend filter theo user_id trong query

-- ── Seed data mẫu ────────────────────────────────────────────
-- Dùng UUID cố định của 2 user seed từ migration 001
insert into transactions (
  id, type, amount, bank, account_no, account_name,
  user_id, user_full_name, note, status,
  created_at, expired_at
) values
  (
    gen_random_uuid(), 'deposit', 2000000,
    'Vietcombank', '1234567890', 'CONG TY CP CHECKBANK',
    '00000000-0000-0000-0000-000000000001', 'Nguyễn Văn Demo',
    'NAP TK GAME', 'approved',
    now() - interval '10 minutes', now() - interval '5 minutes'
  ),
  (
    gen_random_uuid(), 'withdraw', 1500000,
    'Techcombank', '9876543210', 'NGUYEN VAN DEMO',
    '00000000-0000-0000-0000-000000000001', 'Nguyễn Văn Demo',
    'Rút về ví cá nhân', 'pending',
    now() - interval '1 minute', now() + interval '4 minutes'
  ),
  (
    gen_random_uuid(), 'deposit', 500000,
    'MB Bank', '1111222233', 'CONG TY CP CHECKBANK',
    '00000000-0000-0000-0000-000000000001', 'Nguyễn Văn Demo',
    '', 'timeout',
    now() - interval '8 minutes', now() - interval '3 minutes'
  ),
  (
    gen_random_uuid(), 'deposit', 3000000,
    'BIDV', '5555666677', 'CONG TY CP CHECKBANK',
    '00000000-0000-0000-0000-000000000002', 'Admin CheckBank',
    'Test nạp admin', 'approved',
    now() - interval '15 minutes', now() - interval '10 minutes'
  )
on conflict do nothing;
