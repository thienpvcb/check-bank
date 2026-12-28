import { useState, useEffect, useCallback } from 'react';
import {
  Table, Tag, Button, Typography, Space,
  message, Spin, Select, Row, Col,
} from 'antd';
import {
  ReloadOutlined, WalletOutlined,
  ArrowUpOutlined, ArrowDownOutlined,
  ClockCircleOutlined, CheckCircleOutlined,
  CloseCircleOutlined, FieldTimeOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { transactionsApi, authApi, type Transaction, type TxStats } from '../../services/api';
import { useAuthContext } from '../../context/AuthContext';
import DepositModal      from './DepositModal';
import WithdrawModal     from './WithdrawModal';
import AdminApproveModal from './AdminApproveModal';
import VCBBillModal      from './VCBBillModal';

const { Text, Title } = Typography;

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

const STATUS_CFG = {
  pending:  { label: 'Chờ duyệt', color: 'processing', icon: <ClockCircleOutlined /> },
  approved: { label: 'Đã duyệt',  color: 'success',    icon: <CheckCircleOutlined /> },
  rejected: { label: 'Từ chối',   color: 'error',      icon: <CloseCircleOutlined /> },
  timeout:  { label: 'Hết hạn',   color: 'default',    icon: <FieldTimeOutlined /> },
} as const;

export default function NapRutPage() {
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'admin';

  const [data,      setData]      = useState<Transaction[]>([]);
  const [stats,     setStats]     = useState<TxStats | null>(null);
  const [balance,   setBalance]   = useState<number>(0);
  const [available, setAvailable] = useState<number>(0);
  const [loading,   setLoading]   = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType,   setFilterType]   = useState<string>('all');

  // Modal states
  const [depositOpen,  setDepositOpen]  = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [approveTx,    setApproveTx]    = useState<Transaction | null>(null);
  const [billTx,       setBillTx]       = useState<Transaction | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [txs, s, b] = await Promise.all([
        isAdmin ? transactionsApi.getAll() : transactionsApi.getMy(),
        transactionsApi.getStats(),
        authApi.getBalance(),
      ]);
      setData(txs);
      setStats(s);
      setBalance(b.balance);
      setAvailable(b.available);
    } catch {
      message.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Auto-refresh mỗi 30s để cập nhật timeout
  useEffect(() => {
    const id = setInterval(fetchData, 30_000);
    return () => clearInterval(id);
  }, [fetchData]);

  const filtered = data.filter(tx => {
    if (filterStatus !== 'all' && tx.status !== filterStatus) return false;
    if (filterType   !== 'all' && tx.type   !== filterType)   return false;
    return true;
  });

  const columns: ColumnsType<Transaction> = [
    {
      title: 'Mã lệnh',
      dataIndex: 'id',
      width: 100,
      render: (v: string) => (
        <Text style={{ fontFamily: 'monospace', fontSize: 12 }}>{v.slice(-8).toUpperCase()}</Text>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'type',
      width: 90,
      render: (v: string) => (
        <Tag
          color={v === 'deposit' ? 'blue' : 'orange'}
          icon={v === 'deposit' ? <ArrowDownOutlined /> : <ArrowUpOutlined />}
          style={{ fontWeight: 600 }}
        >
          {v === 'deposit' ? 'Nạp' : 'Rút'}
        </Tag>
      ),
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      width: 140,
      align: 'right',
      sorter: (a, b) => a.amount - b.amount,
      render: (v: number, r) => (
        <Text strong style={{ color: r.type === 'deposit' ? '#16a34a' : '#d97706' }}>
          {r.type === 'deposit' ? '+' : '−'}{fmt(v)}
        </Text>
      ),
    },
    {
      title: 'Ngân hàng',
      dataIndex: 'bank',
      width: 120,
    },
    {
      title: 'STK',
      dataIndex: 'account_no',
      width: 120,
      render: (v: string) => <Text style={{ fontFamily: 'monospace' }}>{v}</Text>,
    },
    ...(isAdmin ? [{
      title: 'Người dùng',
      dataIndex: 'user_full_name' as const,
      width: 160,
    }] : []),
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 120,
      render: (v: keyof typeof STATUS_CFG) => {
        const cfg = STATUS_CFG[v] ?? STATUS_CFG.timeout;
        return <Tag color={cfg.color} icon={cfg.icon}>{cfg.label}</Tag>;
      },
    },
    {
      title: 'Hết hạn',
      dataIndex: 'expired_at',
      width: 90,
      render: (v: string, r) => {
        if (r.status !== 'pending') return <Text type="secondary" style={{ fontSize: 11 }}>—</Text>;
        const diff = Math.max(0, Math.floor((new Date(v).getTime() - Date.now()) / 1000));
        const mm = String(Math.floor(diff / 60)).padStart(2, '0');
        const ss = String(diff % 60).padStart(2, '0');
        return (
          <Text style={{ fontSize: 12, color: diff > 60 ? '#16a34a' : diff > 0 ? '#d97706' : '#dc2626' }}>
            {diff > 0 ? `${mm}:${ss}` : 'Hết hạn'}
          </Text>
        );
      },
    },
    {
      title: 'Thời gian',
      dataIndex: 'created_at',
      width: 140,
      sorter: (a, b) => a.created_at.localeCompare(b.created_at),
      defaultSortOrder: 'descend',
      render: (v: string) => (
        <Text style={{ fontSize: 11, color: '#94a3b8' }}>
          {new Date(v).toLocaleString('vi-VN')}
        </Text>
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 150,
      render: (_: unknown, r: Transaction) => {
        const canApprove  = isAdmin && r.status === 'pending';
        // Bill chỉ hiện cho lệnh rút đã approved (Vietcombank)
        const canViewBill = r.type === 'withdraw' && r.status === 'approved' && r.bank === 'Vietcombank';
        if (!canApprove && !canViewBill) return null;
        return (
          <Space size={4}>
            {canApprove && (
              <Button
                size="small"
                type="primary"
                onClick={() => setApproveTx(r)}
                style={{ fontSize: 12 }}
              >
                Xét duyệt
              </Button>
            )}
            {canViewBill && (
              <Button
                size="small"
                icon={<FileTextOutlined />}
                onClick={() => setBillTx(r)}
                style={{ fontSize: 12, borderColor: '#005A2B', color: '#005A2B' }}
              >
                Xem bill
              </Button>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 52px)', overflow: 'hidden' }}>
      {/* ── Header ── */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid #e2e8f0',
        padding: '16px 24px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              {isAdmin ? 'Quản lý Nạp / Rút tiền' : 'Nạp / Rút tiền'}
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {isAdmin
                ? 'Xem và duyệt tất cả lệnh nạp/rút của người dùng'
                : 'Tạo lệnh nạp hoặc rút tiền, theo dõi trạng thái'}
            </Text>
          </div>

          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<ArrowDownOutlined />}
              onClick={() => setDepositOpen(true)}
              style={{ background: '#2563eb' }}
            >
              Nạp tiền
            </Button>
            <Button
              icon={<ArrowUpOutlined />}
              onClick={() => setWithdrawOpen(true)}
              style={{ borderColor: '#d97706', color: '#d97706' }}
            >
              Rút tiền
            </Button>
          </Space>
        </div>

        {/* Stats */}
        {stats && (
          <Row gutter={16} style={{ marginTop: 16 }}>
            {[
              { title: 'Số dư',     value: fmt(balance),           color: '#2563eb',                              isBalance: true },
              { title: 'Khả dụng',  value: fmt(available),         color: available < balance ? '#d97706' : '#16a34a', isBalance: true },
              { title: 'Chờ duyệt', value: stats.pendingCount,     color: '#d97706' },
              { title: 'Đã duyệt',  value: stats.approvedCount,    color: '#16a34a' },
              { title: 'Tổng nạp',  value: fmt(stats.totalDeposit),  color: '#16a34a', isAmount: true },
              { title: 'Tổng rút',  value: fmt(stats.totalWithdraw), color: '#d97706', isAmount: true },
            ].map((s, i) => (
              <Col key={i} xs={12} sm={8} md={4}>
                <div style={{
                  background: s.isBalance ? '#eff6ff' : '#f8fafc',
                  borderRadius: 8,
                  border: `1px solid ${s.isBalance ? '#bfdbfe' : '#e2e8f0'}`,
                  padding: '10px 14px',
                }}>
                  <Text type="secondary" style={{ fontSize: 11 }}>{s.title}</Text>
                  <div>
                    <Text strong style={{ fontSize: s.isAmount || s.isBalance ? 14 : 20, color: s.color }}>
                      {s.value}
                    </Text>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </div>

      {/* ── Toolbar + Filter ── */}
      <div style={{
        background: '#f8fafc', borderBottom: '1px solid #e2e8f0',
        padding: '8px 24px',
        display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0,
      }}>
        <Select
          value={filterType}
          onChange={v => setFilterType(v)}
          size="small"
          style={{ width: 120 }}
          options={[
            { value: 'all',      label: 'Tất cả loại' },
            { value: 'deposit',  label: 'Nạp tiền' },
            { value: 'withdraw', label: 'Rút tiền' },
          ]}
        />
        <Select
          value={filterStatus}
          onChange={v => setFilterStatus(v)}
          size="small"
          style={{ width: 130 }}
          options={[
            { value: 'all',      label: 'Tất cả TT' },
            { value: 'pending',  label: 'Chờ duyệt' },
            { value: 'approved', label: 'Đã duyệt' },
            { value: 'rejected', label: 'Từ chối' },
            { value: 'timeout',  label: 'Hết hạn' },
          ]}
        />
        <Text type="secondary" style={{ fontSize: 12, marginLeft: 4 }}>
          {filtered.length} bản ghi
        </Text>
      </div>

      {/* ── Table ── */}
      <div style={{ flex: 1, overflow: 'auto' }}>
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={filtered}
            rowKey="id"
            size="small"
            pagination={{ pageSize: 20, showTotal: t => `${t} giao dịch` }}
            scroll={{ x: 950 }}
            style={{ background: '#fff' }}
            rowClassName={(r) =>
              r.status === 'timeout'  ? 'row-timeout'  :
              r.status === 'rejected' ? 'row-rejected' : ''
            }
          />
        </Spin>
      </div>

      {/* ── Modals ── */}
      <DepositModal
        open={depositOpen}
        onClose={() => setDepositOpen(false)}
        onSuccess={fetchData}
      />
      <WithdrawModal
        open={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        onSuccess={fetchData}
        available={available}
      />
      {approveTx && (
        <AdminApproveModal
          tx={approveTx}
          onClose={() => setApproveTx(null)}
          onDone={() => { setApproveTx(null); fetchData(); }}
        />
      )}
      <VCBBillModal
        tx={billTx}
        onClose={() => setBillTx(null)}
      />
    </div>
  );
}
