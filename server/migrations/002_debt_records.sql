-- ============================================================
-- CheckBank — Debt Records Table
-- Bảng đối soát dư nợ
-- ============================================================

-- ── Debt Records ─────────────────────────────────────────────
create table if not exists debt_records (
  id                uuid primary key default gen_random_uuid(),
  transaction_code  text unique not null,
  gateway_name      text not null,
  domain            text not null,
  transaction_type  text not null check (transaction_type in ('deposit', 'withdraw')),
  amount            numeric(15,2) not null,  -- dương = dư, âm = nợ
  user_id           text not null,            -- ID user liên quan (có thể là external ID)
  status            text not null default 'pending' check (status in ('pending', 'completed')),
  
  -- Thông tin xử lý (khi admin tạo giao dịch thanh khoản)
  processed_by      uuid references users(id),
  processed_at      timestamptz,
  process_note      text,
  
  -- Bank info cho rút tiền
  withdraw_account  text,
  withdraw_bank     text,
  account_holder    text,
  
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

-- Index cho query phổ biến
create index if not exists idx_debt_records_status on debt_records(status);
create index if not exists idx_debt_records_user_id on debt_records(user_id);
create index if not exists idx_debt_records_created_at on debt_records(created_at desc);

-- ── Row Level Security ───────────────────────────────────────
alter table debt_records enable row level security;

-- Policy: User chỉ đọc records của mình (theo user_id)
create policy "Users can view their own debt records"
  on debt_records for select
  using (true);  -- Tạm thời allow all, sau có thể restrict theo user_id

-- Seed data mẫu
insert into debt_records (transaction_code, gateway_name, domain, transaction_type, amount, user_id, status)
values
  ('TXN001', 'VietcomBank', 'game1.vn', 'deposit', -500000, 'U001', 'pending'),
  ('TXN002', 'MoMo', 'game2.vn', 'withdraw', 1200000, 'U002', 'pending'),
  ('TXN003', 'Techcombank', 'game1.vn', 'deposit', -750000, 'U003', 'pending'),
  ('TXN004', 'BIDV', 'game3.vn', 'withdraw', 2000000, 'U001', 'pending'),
  ('TXN005', 'VietinBank', 'game2.vn', 'deposit', -300000, 'U004', 'pending'),
  ('TXN006', 'ACB', 'game4.vn', 'withdraw', 850000, 'U005', 'completed'),
  ('TXN007', 'VPBank', 'game1.vn', 'deposit', -1500000, 'U002', 'pending'),
  ('TXN008', 'MBBank', 'game5.vn', 'withdraw', 3200000, 'U006', 'pending')
on conflict (transaction_code) do nothing;
