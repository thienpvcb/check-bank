// Central API service — auth only
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

const getToken = () => sessionStorage.getItem('cb_token');

const headers = (extra: Record<string, string> = {}): Record<string, string> => ({
  'Content-Type': 'application/json',
  ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
  ...extra,
});

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data.data as T;
}

const post   = <T>(path: string, body: unknown) => request<T>('POST',   path, body);
const get    = <T>(path: string)               => request<T>('GET',    path);
const put    = <T>(path: string, body: unknown) => request<T>('PUT',    path, body);
const del    = <T>(path: string)               => request<T>('DELETE', path);

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  login: (username: string, password: string) =>
    post<{ token: string; user: import('../store/authStore').User }>('/auth/login', { username, password }),

  me: () => get<import('../store/authStore').User>('/auth/me'),

  logout: () => post('/auth/logout', {}),

  getBalance: () => get<{ balance: number; available: number }>('/auth/balance'),
};

// ── Token helpers ─────────────────────────────────────────────
export const setToken = (token: string) => sessionStorage.setItem('cb_token', token);
export const clearToken = () => sessionStorage.removeItem('cb_token');

// ── Debts API ─────────────────────────────────────────────────
export interface DebtRecord {
  id: string;
  transaction_code: string;
  gateway_name: string;
  domain: string;
  transaction_type: 'deposit' | 'withdraw';
  amount: number;
  user_id: string;
  status: 'pending' | 'completed';
  processed_by?: string;
  processed_at?: string;
  process_note?: string;
  withdraw_account?: string;
  withdraw_bank?: string;
  account_holder?: string;
  created_at: string;
  updated_at?: string;
}

export interface DebtStats {
  pendingCount: number;
  totalDebt: number;
  totalCredit: number;
  total: number;
}

export interface CreateDebtInput {
  transaction_code: string;
  gateway_name: string;
  domain: string;
  transaction_type: 'deposit' | 'withdraw';
  amount: number;
  user_id: string;
}

export interface ProcessDebtInput {
  note?: string;
  withdraw_account?: string;
  withdraw_bank?: string;
  account_holder?: string;
}

export const debtsApi = {
  // GET - All users can read
  getAll: () => get<DebtRecord[]>('/debts'),
  getStats: () => get<DebtStats>('/debts/stats'),
  getById: (id: string) => get<DebtRecord>(`/debts/${id}`),
  
  // POST/PUT/DELETE - Admin only
  create: (data: CreateDebtInput) => post<DebtRecord>('/debts', data),
  process: (id: string, data: ProcessDebtInput) => put<DebtRecord>(`/debts/${id}/process`, data),
  delete: (id: string) => del<void>(`/debts/${id}`),
};

// ── Transactions API — Nạp / Rút tiền ────────────────────────
export type TxType   = 'deposit' | 'withdraw';
export type TxStatus = 'pending' | 'approved' | 'rejected' | 'timeout';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  bank: string;
  account_no: string;
  account_name: string;
  user_id: string;
  user_full_name: string;
  note: string;
  status: TxStatus;
  created_at: string;
  expired_at: string;
  approved_by?: string;
  approved_at?: string;
  rejected_reason?: string;
}

export interface TxStats {
  total: number;
  pendingCount: number;
  approvedCount: number;
  rejectedCount: number;
  timeoutCount: number;
  totalDeposit: number;
  totalWithdraw: number;
}

export interface CreateTxInput {
  type: TxType;
  amount: number;
  bank: string;
  account_no: string;
  account_name: string;
  note?: string;
}

export interface CreateTxForUserInput extends CreateTxInput {
  user_id: string;
  user_full_name: string;
}

export const transactionsApi = {
  // User / Admin tạo lệnh của mình
  create: (data: CreateTxInput) =>
    post<Transaction>('/transactions', data),

  // Admin tạo thay cho user (auto-approved)
  createForUser: (data: CreateTxForUserInput) =>
    post<Transaction>('/transactions/admin', data),

  // Admin: lấy tất cả
  getAll: (params?: { type?: TxType; status?: TxStatus }) => {
    const q = new URLSearchParams();
    if (params?.type)   q.set('type',   params.type);
    if (params?.status) q.set('status', params.status);
    const qs = q.toString();
    return get<Transaction[]>(`/transactions${qs ? `?${qs}` : ''}`);
  },

  // User: lấy lệnh của mình
  getMy: (params?: { type?: TxType; status?: TxStatus }) => {
    const q = new URLSearchParams();
    if (params?.type)   q.set('type',   params.type);
    if (params?.status) q.set('status', params.status);
    const qs = q.toString();
    return get<Transaction[]>(`/transactions/my${qs ? `?${qs}` : ''}`);
  },

  getStats: () => get<TxStats>('/transactions/stats'),
  getById:  (id: string) => get<Transaction>(`/transactions/${id}`),
  approve:  (id: string) => put<Transaction>(`/transactions/${id}/approve`, {}),
  reject:   (id: string, reason: string) =>
    put<Transaction>(`/transactions/${id}/reject`, { reason }),
};
