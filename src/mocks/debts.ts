export interface DebtRecord {
  id: string;
  transactionCode: string;
  gatewayName: string;
  domain: string;
  transactionType: 'deposit' | 'withdraw';
  amount: number; // dương = dư, âm = nợ
  userId: string;
  createdAt: string;
  status: 'pending' | 'completed';
}

export const mockDebtRecords: DebtRecord[] = [
  {
    id: '1',
    transactionCode: 'TXN001',
    gatewayName: 'VietcomBank',
    domain: 'game1.vn',
    transactionType: 'deposit',
    amount: -500000,
    userId: 'U001',
    createdAt: '2026-12-27 10:30:00',
    status: 'pending',
  },
  {
    id: '2',
    transactionCode: 'TXN002',
    gatewayName: 'MoMo',
    domain: 'game2.vn',
    transactionType: 'withdraw',
    amount: 1200000,
    userId: 'U002',
    createdAt: '2026-12-27 11:45:00',
    status: 'pending',
  },
  {
    id: '3',
    transactionCode: 'TXN003',
    gatewayName: 'Techcombank',
    domain: 'game1.vn',
    transactionType: 'deposit',
    amount: -750000,
    userId: 'U003',
    createdAt: '2026-12-27 12:00:00',
    status: 'pending',
  },
  {
    id: '4',
    transactionCode: 'TXN004',
    gatewayName: 'BIDV',
    domain: 'game3.vn',
    transactionType: 'withdraw',
    amount: 2000000,
    userId: 'U001',
    createdAt: '2026-12-27 13:15:00',
    status: 'pending',
  },
  {
    id: '5',
    transactionCode: 'TXN005',
    gatewayName: 'VietinBank',
    domain: 'game2.vn',
    transactionType: 'deposit',
    amount: -300000,
    userId: 'U004',
    createdAt: '2026-12-27 14:30:00',
    status: 'pending',
  },
  {
    id: '6',
    transactionCode: 'TXN006',
    gatewayName: 'ACB',
    domain: 'game4.vn',
    transactionType: 'withdraw',
    amount: 850000,
    userId: 'U005',
    createdAt: '2026-12-27 15:00:00',
    status: 'completed',
  },
  {
    id: '7',
    transactionCode: 'TXN007',
    gatewayName: 'VPBank',
    domain: 'game1.vn',
    transactionType: 'deposit',
    amount: -1500000,
    userId: 'U002',
    createdAt: '2026-12-27 15:30:00',
    status: 'pending',
  },
  {
    id: '8',
    transactionCode: 'TXN008',
    gatewayName: 'MBBank',
    domain: 'game5.vn',
    transactionType: 'withdraw',
    amount: 3200000,
    userId: 'U006',
    createdAt: '2026-12-27 16:00:00',
    status: 'pending',
  },
];
