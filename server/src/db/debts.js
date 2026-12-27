import { sql, supabase } from './index.js';

// ══════════════════════════════════════════════════════════════
// DEBT RECORDS — Database operations
// ══════════════════════════════════════════════════════════════

// In-memory fallback khi không có DB
let inMemoryDebts = [
  { id: '1', transaction_code: 'TXN001', gateway_name: 'VietcomBank', domain: 'game1.vn', transaction_type: 'deposit', amount: -500000, user_id: 'U001', status: 'pending', created_at: new Date().toISOString() },
  { id: '2', transaction_code: 'TXN002', gateway_name: 'MoMo', domain: 'game2.vn', transaction_type: 'withdraw', amount: 1200000, user_id: 'U002', status: 'pending', created_at: new Date().toISOString() },
  { id: '3', transaction_code: 'TXN003', gateway_name: 'Techcombank', domain: 'game1.vn', transaction_type: 'deposit', amount: -750000, user_id: 'U003', status: 'pending', created_at: new Date().toISOString() },
  { id: '4', transaction_code: 'TXN004', gateway_name: 'BIDV', domain: 'game3.vn', transaction_type: 'withdraw', amount: 2000000, user_id: 'U001', status: 'pending', created_at: new Date().toISOString() },
  { id: '5', transaction_code: 'TXN005', gateway_name: 'VietinBank', domain: 'game2.vn', transaction_type: 'deposit', amount: -300000, user_id: 'U004', status: 'pending', created_at: new Date().toISOString() },
  { id: '6', transaction_code: 'TXN006', gateway_name: 'ACB', domain: 'game4.vn', transaction_type: 'withdraw', amount: 850000, user_id: 'U005', status: 'completed', created_at: new Date().toISOString() },
  { id: '7', transaction_code: 'TXN007', gateway_name: 'VPBank', domain: 'game1.vn', transaction_type: 'deposit', amount: -1500000, user_id: 'U002', status: 'pending', created_at: new Date().toISOString() },
  { id: '8', transaction_code: 'TXN008', gateway_name: 'MBBank', domain: 'game5.vn', transaction_type: 'withdraw', amount: 3200000, user_id: 'U006', status: 'pending', created_at: new Date().toISOString() },
];

// ── GET ALL ──────────────────────────────────────────────────
export async function getAllDebts() {
  if (!supabase) {
    return inMemoryDebts;
  }
  
  const { data, error } = await supabase
    .from('debt_records')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
}

// ── GET BY ID ────────────────────────────────────────────────
export async function getDebtById(id) {
  if (!supabase) {
    return inMemoryDebts.find(d => d.id === id) || null;
  }
  
  const { data, error } = await supabase
    .from('debt_records')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error && error.code !== 'PGRST116') throw error;
  return data || null;
}

// ── CREATE (Admin only) ──────────────────────────────────────
export async function createDebt(debtData) {
  if (!supabase) {
    const newDebt = {
      id: String(inMemoryDebts.length + 1),
      ...debtData,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    inMemoryDebts.push(newDebt);
    return newDebt;
  }
  
  const { data, error } = await supabase
    .from('debt_records')
    .insert({
      transaction_code: debtData.transaction_code,
      gateway_name: debtData.gateway_name,
      domain: debtData.domain,
      transaction_type: debtData.transaction_type,
      amount: debtData.amount,
      user_id: debtData.user_id,
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// ── PROCESS (Admin - xử lý giao dịch thanh khoản) ────────────
export async function processDebt(id, processData, adminId) {
  if (!supabase) {
    const idx = inMemoryDebts.findIndex(d => d.id === id);
    if (idx === -1) return null;
    
    inMemoryDebts[idx] = {
      ...inMemoryDebts[idx],
      status: 'completed',
      processed_by: adminId,
      processed_at: new Date().toISOString(),
      process_note: processData.note || '',
      withdraw_account: processData.withdraw_account,
      withdraw_bank: processData.withdraw_bank,
      account_holder: processData.account_holder,
      updated_at: new Date().toISOString(),
    };
    return inMemoryDebts[idx];
  }
  
  const { data, error } = await supabase
    .from('debt_records')
    .update({
      status: 'completed',
      processed_by: adminId,
      processed_at: new Date().toISOString(),
      process_note: processData.note || '',
      withdraw_account: processData.withdraw_account || null,
      withdraw_bank: processData.withdraw_bank || null,
      account_holder: processData.account_holder || null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// ── DELETE (Admin only) ──────────────────────────────────────
export async function deleteDebt(id) {
  if (!supabase) {
    const idx = inMemoryDebts.findIndex(d => d.id === id);
    if (idx === -1) return false;
    inMemoryDebts.splice(idx, 1);
    return true;
  }
  
  const { error } = await supabase
    .from('debt_records')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
  return true;
}

// ── STATS ────────────────────────────────────────────────────
export async function getDebtStats() {
  const debts = await getAllDebts();
  
  const pending = debts.filter(d => d.status === 'pending');
  const totalDebt = pending
    .filter(d => d.amount < 0)
    .reduce((sum, d) => sum + Number(d.amount), 0);
  const totalCredit = pending
    .filter(d => d.amount > 0)
    .reduce((sum, d) => sum + Number(d.amount), 0);
  
  return {
    pendingCount: pending.length,
    totalDebt,
    totalCredit,
    total: debts.length,
  };
}
