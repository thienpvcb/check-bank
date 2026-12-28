import bcrypt from 'bcryptjs';
import { supabase, isDbReady } from './index.js';

// ── In-memory fallback ────────────────────────────────────────
const hash = (p) => bcrypt.hashSync(p, 10);
const memUsers = [
  { id: 'u1', username: 'demo',  passwordHash: hash('demo123'),  fullName: 'Nguyễn Văn Demo',  email: 'demo@checkbank.vn',  avatar: 'ND', role: 'user',  isActive: true, balance: 5000000, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'u2', username: 'admin', passwordHash: hash('admin123'), fullName: 'Admin CheckBank',  email: 'admin@checkbank.vn', avatar: 'AD', role: 'admin', isActive: true, balance: 10000000, createdAt: '2026-01-01T00:00:00Z' },
];

// ── Row mapper: snake_case DB → camelCase JS ──────────────────
const fromDb = (row) => row ? ({
  id:           row.id,
  username:     row.username,
  passwordHash: row.password_hash,
  fullName:     row.full_name,
  email:        row.email,
  avatar:       row.avatar,
  role:         row.role,
  isActive:     row.is_active !== undefined && row.is_active !== null ? Boolean(row.is_active) : true,
  balance:      Number(row.balance ?? 0),
  createdAt:    row.created_at,
}) : null;

export const safeUser = (u) => {
  if (!u) return null;
  const { passwordHash, password_hash, ...safe } = u;
  void passwordHash; void password_hash;
  return safe;
};

// ── findByUsername ─────────────────────────────────────────────
export const findByUsername = async (username) => {
  if (!isDbReady()) {
    return memUsers.find((u) => u.username === username) ?? null;
  }
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('username', username)
    .single();
  if (error) return null;
  return fromDb(data);
};

// ── findById ───────────────────────────────────────────────────
export const findById = async (id) => {
  if (!isDbReady()) {
    return memUsers.find((u) => u.id === id) ?? null;
  }
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', id)
    .single();
  if (error) return null;
  return fromDb(data);
};


// ── getBalance ─────────────────────────────────────────────────
export const getBalance = async (userId) => {
  const user = await findById(userId);
  return user?.balance ?? 0;
};

// ── getAvailableBalance (trừ pending withdraws) ────────────────
// Số dư khả dụng = balance - tổng các lệnh rút đang pending
export const getAvailableBalance = async (userId) => {
  const balance = await getBalance(userId);
  
  // Import động để tránh circular dependency
  const { getPendingWithdrawTotal } = await import('./transactions.js');
  const pendingWithdraw = await getPendingWithdrawTotal(userId);
  
  return balance - pendingWithdraw;
};

// ── updateBalance (internal use) ───────────────────────────────
export const updateBalance = async (userId, newBalance) => {
  if (!isDbReady()) {
    const idx = memUsers.findIndex(u => u.id === userId);
    if (idx !== -1) {
      memUsers[idx].balance = newBalance;
      return memUsers[idx];
    }
    return null;
  }

  const { data, error } = await supabase
    .from('users')
    .update({ balance: newBalance })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;
  return fromDb(data);
};

// ── addBalance (nạp tiền) ──────────────────────────────────────
export const addBalance = async (userId, amount) => {
  const current = await getBalance(userId);
  return updateBalance(userId, current + Number(amount));
};

// ── subtractBalance (rút tiền) ─────────────────────────────────
export const subtractBalance = async (userId, amount) => {
  const current = await getBalance(userId);
  const newBalance = current - Number(amount);
  
  if (newBalance < 0) {
    throw new Error(`Số dư không đủ. Hiện có: ${current.toLocaleString('vi-VN')} ₫`);
  }
  
  return updateBalance(userId, newBalance);
};

// ── checkSufficientBalance (dùng available balance) ────────────
export const checkSufficientBalance = async (userId, amount) => {
  const available = await getAvailableBalance(userId);
  return available >= Number(amount);
};
