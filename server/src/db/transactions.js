import { supabase } from './index.js';

// ══════════════════════════════════════════════════════════════
// TRANSACTIONS — Nạp / Rút tiền
// Dùng Supabase client (REST API) thay vì postgres.js (TCP)
// để tránh lỗi IPv6 trên một số hosting
// ══════════════════════════════════════════════════════════════

// In-memory fallback khi không có DB
let inMemoryTx = [];

// ── Auto-timeout helper ──────────────────────────────────────
async function runAutoTimeout() {
  if (!supabase) return;
  
  const now = new Date().toISOString();
  await supabase
    .from('transactions')
    .update({ status: 'timeout' })
    .eq('status', 'pending')
    .lt('expired_at', now);
}

// ── Lấy tất cả giao dịch (Admin) ────────────────────────────
export async function getAllTransactions({ type, status } = {}) {
  await runAutoTimeout();

  if (!supabase) return inMemoryTx;

  let query = supabase
    .from('transactions')
    .select('*')
    .order('created_at', { ascending: false });

  if (type)   query = query.eq('type', type);
  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

// ── Lấy giao dịch theo user ──────────────────────────────────
export async function getTransactionsByUser(userId, { type, status } = {}) {
  await runAutoTimeout();

  if (!supabase) {
    return inMemoryTx.filter(t => t.user_id === userId);
  }

  let query = supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (type)   query = query.eq('type', type);
  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

// ── Lấy 1 giao dịch theo id ──────────────────────────────────
export async function getTransactionById(id) {
  if (!supabase) {
    return inMemoryTx.find(t => t.id === id) || null;
  }

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data || null;
}

// ── Tạo lệnh nạp/rút mới ─────────────────────────────────────
export async function createTransaction({
  type, amount, bank, account_no, account_name,
  user_id, user_full_name, note = '',
}) {
  const now = new Date();
  const expired = new Date(now.getTime() + 5 * 60 * 1000); // +5 phút

  if (!supabase) {
    const newTx = {
      id: crypto.randomUUID(),
      type, amount, bank, account_no, account_name,
      user_id, user_full_name, note,
      status: 'pending',
      created_at: now.toISOString(),
      expired_at: expired.toISOString(),
    };
    inMemoryTx.unshift(newTx);
    return newTx;
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      type, amount, bank, account_no, account_name,
      user_id, user_full_name, note,
      status: 'pending',
      created_at: now.toISOString(),
      expired_at: expired.toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ── Admin duyệt lệnh ─────────────────────────────────────────
export async function approveTransaction(id, adminId) {
  const tx = await getTransactionById(id);
  if (!tx) return null;

  if (tx.status === 'timeout') {
    throw new Error('Lệnh đã hết thời gian xử lý (timeout)');
  }
  if (tx.status !== 'pending') {
    throw new Error(`Lệnh đang ở trạng thái "${tx.status}", không thể duyệt`);
  }
  if (new Date(tx.expired_at) < new Date()) {
    throw new Error('Lệnh đã hết hạn');
  }

  if (!supabase) {
    const idx = inMemoryTx.findIndex(t => t.id === id);
    if (idx !== -1) {
      inMemoryTx[idx] = {
        ...inMemoryTx[idx],
        status: 'approved',
        approved_by: adminId,
        approved_at: new Date().toISOString(),
      };
      return inMemoryTx[idx];
    }
    return null;
  }

  const { data, error } = await supabase
    .from('transactions')
    .update({
      status: 'approved',
      approved_by: adminId,
      approved_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('status', 'pending')
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ── Admin từ chối lệnh ───────────────────────────────────────
export async function rejectTransaction(id, adminId, reason) {
  const tx = await getTransactionById(id);
  if (!tx) return null;

  if (tx.status !== 'pending') {
    throw new Error(`Lệnh đang ở trạng thái "${tx.status}", không thể từ chối`);
  }

  if (!supabase) {
    const idx = inMemoryTx.findIndex(t => t.id === id);
    if (idx !== -1) {
      inMemoryTx[idx] = {
        ...inMemoryTx[idx],
        status: 'rejected',
        approved_by: adminId,
        approved_at: new Date().toISOString(),
        rejected_reason: reason ?? '',
      };
      return inMemoryTx[idx];
    }
    return null;
  }

  const { data, error } = await supabase
    .from('transactions')
    .update({
      status: 'rejected',
      approved_by: adminId,
      approved_at: new Date().toISOString(),
      rejected_reason: reason ?? '',
    })
    .eq('id', id)
    .eq('status', 'pending')
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ── Admin tạo lệnh thay cho user (auto-approved) ─────────────
export async function createTransactionForUser({
  type, amount, bank, account_no, account_name,
  user_id, user_full_name, note = '',
  admin_id,
}) {
  const now = new Date();
  const expired = new Date(now.getTime() + 5 * 60 * 1000);

  if (!supabase) {
    const newTx = {
      id: crypto.randomUUID(),
      type, amount, bank, account_no, account_name,
      user_id, user_full_name, note,
      status: 'approved',
      approved_by: admin_id,
      approved_at: now.toISOString(),
      created_at: now.toISOString(),
      expired_at: expired.toISOString(),
    };
    inMemoryTx.unshift(newTx);
    return newTx;
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      type, amount, bank, account_no, account_name,
      user_id, user_full_name, note,
      status: 'approved',
      approved_by: admin_id,
      approved_at: now.toISOString(),
      created_at: now.toISOString(),
      expired_at: expired.toISOString(),
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

// ── Thống kê ─────────────────────────────────────────────────
export async function getTransactionStats(userId = null) {
  await runAutoTimeout();

  const txs = userId
    ? await getTransactionsByUser(userId)
    : await getAllTransactions();

  const pending  = txs.filter(t => t.status === 'pending').length;
  const approved = txs.filter(t => t.status === 'approved').length;
  const rejected = txs.filter(t => t.status === 'rejected').length;
  const timeout  = txs.filter(t => t.status === 'timeout').length;

  const totalDeposit = txs
    .filter(t => t.type === 'deposit' && t.status === 'approved')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalWithdraw = txs
    .filter(t => t.type === 'withdraw' && t.status === 'approved')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return {
    total: txs.length,
    pendingCount: pending,
    approvedCount: approved,
    rejectedCount: rejected,
    timeoutCount: timeout,
    totalDeposit,
    totalWithdraw,
  };
}
