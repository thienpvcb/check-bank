import bcrypt from 'bcryptjs';
import { supabase, isDbReady } from './index.js';

// ── In-memory fallback ────────────────────────────────────────
const hash = (p) => bcrypt.hashSync(p, 10);
const memUsers = [
  { id: 'u1', username: 'demo',  passwordHash: hash('demo123'),  fullName: 'Nguyễn Văn Demo',  email: 'demo@checkbank.vn',  avatar: 'ND', role: 'user',  isActive: true, createdAt: '2026-01-01T00:00:00Z' },
  { id: 'u2', username: 'admin', passwordHash: hash('admin123'), fullName: 'Admin CheckBank',  email: 'admin@checkbank.vn', avatar: 'AD', role: 'admin', isActive: true, createdAt: '2026-01-01T00:00:00Z' },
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
