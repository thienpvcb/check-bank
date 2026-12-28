import dayjs from 'dayjs';

export type TxType   = 'deposit' | 'withdraw';
export type TxStatus = 'pending' | 'approved' | 'rejected' | 'timeout';

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  bank: string;           // tên ngân hàng
  accountNo: string;      // STK đích
  accountName: string;    // chủ tài khoản
  userId: string;
  userFullName: string;
  note: string;
  status: TxStatus;
  createdAt: string;      // ISO string
  expiredAt: string;      // createdAt + 5 phút
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
}

// In-memory store (reset khi refresh trang — đủ cho mock)
let _store: Transaction[] = [
  makeDemo('t1', 'deposit',  2000000, 'Vietcombank',  '1234567890', 'Nguyễn Văn A',  'u1', 'Nguyễn Văn Demo', 'NAP TK GAME', 'approved', -10),
  makeDemo('t2', 'withdraw', 1500000, 'Techcombank',  '9876543210', 'Trần Thị B',    'u1', 'Nguyễn Văn Demo', 'Rút về ví',   'pending',  -2),
  makeDemo('t3', 'deposit',  500000,  'MB Bank',      '1111222233', 'Lê Văn C',      'u1', 'Nguyễn Văn Demo', '',            'timeout',  -8),
  makeDemo('t4', 'withdraw', 3000000, 'BIDV',         '5555666677', 'Phạm Thị D',    'u2', 'Admin CheckBank', 'Rút lương',   'approved', -15),
  makeDemo('t5', 'deposit',  1000000, 'VietinBank',   '8888999900', 'Hoàng Văn E',   'u2', 'Admin CheckBank', '',            'pending',  -1),
];

function makeDemo(
  id: string, type: TxType, amount: number, bank: string,
  accountNo: string, accountName: string, userId: string, userFullName: string,
  note: string, status: TxStatus, minutesAgo: number,
): Transaction {
  const createdAt = dayjs().add(minutesAgo, 'minute').toISOString();
  const expiredAt = dayjs(createdAt).add(5, 'minute').toISOString();
  return { id, type, amount, bank, accountNo, accountName, userId, userFullName, note, status, createdAt, expiredAt };
}

// ── CRUD helpers ───────────────────────────────────────────────

export function getAll(): Transaction[] {
  // Tự động timeout các lệnh quá 5 phút còn pending
  _store = _store.map(tx =>
    tx.status === 'pending' && dayjs().isAfter(dayjs(tx.expiredAt))
      ? { ...tx, status: 'timeout' }
      : tx
  );
  return [..._store];
}

export function getByUser(userId: string): Transaction[] {
  return getAll().filter(tx => tx.userId === userId);
}

export function create(input: Omit<Transaction, 'id' | 'createdAt' | 'expiredAt' | 'status'>): Transaction {
  const now = dayjs();
  const tx: Transaction = {
    ...input,
    id: `tx_${Date.now()}`,
    status: 'pending',
    createdAt: now.toISOString(),
    expiredAt: now.add(5, 'minute').toISOString(),
  };
  _store.unshift(tx);
  return tx;
}

export function approve(id: string, approvedBy: string): Transaction | null {
  const idx = _store.findIndex(tx => tx.id === id);
  if (idx === -1) return null;
  _store[idx] = { ..._store[idx], status: 'approved', approvedBy, approvedAt: dayjs().toISOString() };
  return _store[idx];
}

export function reject(id: string, approvedBy: string, reason: string): Transaction | null {
  const idx = _store.findIndex(tx => tx.id === id);
  if (idx === -1) return null;
  _store[idx] = { ..._store[idx], status: 'rejected', approvedBy, rejectedReason: reason };
  return _store[idx];
}

// Ngân hàng VN
export const BANKS = [
  { code: 'VCB',  name: 'Vietcombank',    stk: '1234567890', holder: 'CONG TY CP CHECKBANK' },
  { code: 'TCB',  name: 'Techcombank',    stk: '9876543210', holder: 'CONG TY CP CHECKBANK' },
  { code: 'MB',   name: 'MB Bank',        stk: '1111222233', holder: 'CONG TY CP CHECKBANK' },
  { code: 'BIDV', name: 'BIDV',           stk: '5555666677', holder: 'CONG TY CP CHECKBANK' },
  { code: 'VTB',  name: 'VietinBank',     stk: '8888999900', holder: 'CONG TY CP CHECKBANK' },
  { code: 'ACB',  name: 'ACB',            stk: '3333444455', holder: 'CONG TY CP CHECKBANK' },
  { code: 'VPB',  name: 'VPBank',         stk: '7777888899', holder: 'CONG TY CP CHECKBANK' },
  { code: 'TPB',  name: 'TPBank',         stk: '2222333344', holder: 'CONG TY CP CHECKBANK' },
];

export const DENOMINATIONS = [100_000, 200_000, 500_000, 1_000_000, 2_000_000, 5_000_000];
