-- ============================================================
-- CheckBank — Add balance to users
-- Migration 005
-- Chạy trong Supabase Dashboard → SQL Editor
-- ============================================================

-- Thêm cột balance (số dư tài khoản, mặc định 0)
alter table users 
add column if not exists balance numeric(15, 2) not null default 0;

-- Cập nhật balance cho user demo (giả sử đã có 5tr)
update users 
set balance = 5000000 
where username = 'demo';

-- Cập nhật balance cho admin
update users 
set balance = 10000000 
where username = 'admin';
