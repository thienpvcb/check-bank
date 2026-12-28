import { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  Typography,
  Space,
  message,
  Spin,
  Select,
  Checkbox,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  FilterOutlined,
  LeftOutlined,
  RightOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { debtsApi, type DebtRecord } from '../../services/api';
import { useAuthContext } from '../../context/AuthContext';

dayjs.locale('vi');

const { Text } = Typography;

// ── Status & Stage config (CheckBank context) ───────────────
const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  completed: { label: 'Hoàn thành', color: 'success' },
  pending:   { label: 'Đang xử lý', color: 'processing' },
  cancelled: { label: 'Đã huỷ',     color: 'default' },
};

const TYPE_LABEL: Record<string, string> = {
  deposit:  'Nạp tiền',
  withdraw: 'Rút tiền',
};

// ── Extended record ──────────────────────────────────────────
interface EnrichedRecord extends DebtRecord {
  handler?: string;
  category?: string;
}

const MOCK_HANDLERS = ['Nguyễn Đức Việt', 'Trần Trung Kiên', 'Lê Thị Hoa'];
const MOCK_CATEGORIES = ['Thanh toán nội địa', 'Thanh toán quốc tế', 'Tiết kiệm', 'Vay tín chấp'];

function enrich(r: DebtRecord, idx: number): EnrichedRecord {
  return {
    ...r,
    handler:  MOCK_HANDLERS[idx % MOCK_HANDLERS.length],
    category: MOCK_CATEGORIES[idx % MOCK_CATEGORIES.length],
  };
}

// ── Mini Calendar sidebar ────────────────────────────────────
const SideCalendar = () => {
  const [current, setCurrent] = useState(dayjs());
  const today = dayjs();

  const daysInMonth = current.daysInMonth();
  const startDow = current.startOf('month').day(); // 0=Sun
  const offset = (startDow + 6) % 7; // shift to Mon-first

  const cells: (number | null)[] = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

  // Upcoming tasks (mock)
  const upcomingTasks = [
    { color: '#2563eb', label: 'Đối soát VCB batch sáng' },
    { color: '#16a34a', label: 'Kiểm tra cổng MoMo' },
    { color: '#d97706', label: 'Báo cáo cuối ngày' },
  ];

  return (
    <div style={{ padding: '12px 10px' }}>
      {/* Month navigator */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
        <button onClick={() => setCurrent(c => c.subtract(1, 'month'))}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', padding: 2 }}>
          <LeftOutlined style={{ fontSize: 11 }} />
        </button>
        <Text strong style={{ fontSize: 12, color: '#1e293b' }}>
          {current.format('MM/YYYY')}
        </Text>
        <button onClick={() => setCurrent(c => c.add(1, 'month'))}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2563eb', padding: 2 }}>
          <RightOutlined style={{ fontSize: 11 }} />
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: 2 }}>
        {DOW.map(d => (
          <div key={d} style={{ textAlign: 'center', fontSize: 10, color: '#94a3b8', fontWeight: 600, padding: '2px 0' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Weeks */}
      {weeks.map((week, wi) => (
        <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {week.map((day, di) => {
            const isSameMonth = current.month() === today.month() && current.year() === today.year();
            const isToday = isSameMonth && day === today.date();
            const isWeekend = di >= 5; // Sat, Sun
            return (
              <div key={di} style={{
                textAlign: 'center',
                fontSize: 11,
                padding: '3px 1px',
                borderRadius: 4,
                cursor: day ? 'pointer' : 'default',
                background: isToday ? '#2563eb' : 'transparent',
                color: isToday ? '#fff'
                     : isWeekend && day ? '#ef4444'
                     : day ? '#1e293b'
                     : 'transparent',
                fontWeight: isToday ? 700 : 400,
                lineHeight: '18px',
              }}>
                {day ?? ''}
              </div>
            );
          })}
        </div>
      ))}

      {/* Today label */}
      <div style={{ marginTop: 12, borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>
        <Text style={{ fontSize: 10, fontWeight: 600, color: '#64748b', letterSpacing: 0.5, textTransform: 'uppercase' }}>
          {today.format('dddd, D/M')}
        </Text>
        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 5 }}>
          {upcomingTasks.map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 6 }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: t.color, flexShrink: 0, marginTop: 3,
              }} />
              <span style={{ fontSize: 11, color: '#475569', lineHeight: 1.4 }}>{t.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── Main Page ────────────────────────────────────────────────
const DebtReconciliation = () => {
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'admin';

  const [data, setData] = useState<EnrichedRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<EnrichedRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // Toolbar state
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterView, setFilterView] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const debts = await debtsApi.getAll();
      setData(debts.map(enrich));
    } catch {
      message.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Math.abs(amount));

  const handleAction = (record: EnrichedRecord) => {
    if (!isAdmin) { message.warning('Chỉ Admin mới có quyền xử lý'); return; }
    setSelectedRecord(record);
    form.resetFields();
    setModalVisible(true);
  };

  const handleSubmit = async () => {
    if (!selectedRecord || !isAdmin) return;
    try {
      await form.validateFields();
      setSubmitting(true);
      const values = form.getFieldsValue();
      await debtsApi.process(selectedRecord.id, {
        note: values.note,
        withdraw_account: values.withdraw_account,
        withdraw_bank: values.withdraw_bank,
        account_holder: values.account_holder,
      });
      message.success('Xử lý thành công');
      setModalVisible(false);
      fetchData();
    } catch {
      message.error('Có lỗi xảy ra');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter logic
  const filteredData = data.filter(r => {
    if (filterView === 'pending' && r.status !== 'pending') return false;
    if (filterView === 'completed' && r.status !== 'completed') return false;
    if (filterType !== 'all' && r.transaction_type !== filterType) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredData.length / pageSize);
  const paginatedData = filteredData.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Columns
  const columns: ColumnsType<EnrichedRecord> = [
    {
      title: '',
      key: 'check',
      width: 36,
      render: (_, record) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={e => setSelectedRows(prev =>
            e.target.checked ? [...prev, record.id] : prev.filter(id => id !== record.id)
          )}
        />
      ),
    },
    {
      title: 'Mã GD',
      dataIndex: 'transaction_code',
      key: 'code',
      width: 110,
      render: (v: string, record) => (
        <Tooltip title="Nhấp để xử lý">
          <a onClick={() => handleAction(record)}
            style={{ color: '#2563eb', fontWeight: 600, fontSize: 12, fontFamily: 'monospace' }}>
            {v}
          </a>
        </Tooltip>
      ),
    },
    {
      title: 'Tiêu đề',
      key: 'title',
      render: (_, record) => (
        <Tooltip title={`${record.gateway_name} · ${record.domain}`}>
          <div>
            <div style={{ fontSize: 13, color: '#1e293b', fontWeight: 500 }}>
              {TYPE_LABEL[record.transaction_type]} qua {record.gateway_name}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>
              {record.domain}
            </div>
          </div>
        </Tooltip>
      ),
    },
    {
      title: 'Người xử lý',
      dataIndex: 'handler',
      key: 'handler',
      width: 150,
      render: (v: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 22, height: 22, borderRadius: '50%',
            background: 'linear-gradient(135deg, #93c5fd, #2563eb)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 9, color: '#fff', fontWeight: 700, flexShrink: 0,
          }}>
            {v.split(' ').pop()?.charAt(0)}
          </div>
          <Text style={{ fontSize: 12, color: '#475569' }}>{v}</Text>
        </div>
      ),
    },
    {
      title: 'Danh mục',
      dataIndex: 'category',
      key: 'category',
      width: 160,
      render: (v: string) => <Text style={{ fontSize: 12, color: '#64748b' }}>{v}</Text>,
    },
    {
      title: 'Loại',
      dataIndex: 'transaction_type',
      key: 'type',
      width: 90,
      render: (v: string) => (
        <Tag
          color={v === 'deposit' ? 'blue' : 'orange'}
          style={{ fontSize: 11, fontWeight: 500 }}
        >
          {TYPE_LABEL[v]}
        </Tag>
      ),
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      width: 130,
      align: 'right',
      sorter: (a, b) => Math.abs(a.amount) - Math.abs(b.amount),
      render: (v: number) => (
        <Text strong style={{ fontSize: 12, color: v >= 0 ? '#16a34a' : '#dc2626' }}>
          {v >= 0 ? '+' : '−'}{formatCurrency(v)}
        </Text>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (v: string) => {
        const cfg = STATUS_CONFIG[v] ?? { label: v, color: 'default' };
        const icon = v === 'completed' ? <CheckCircleOutlined />
                   : v === 'pending'   ? <ClockCircleOutlined />
                   : v === 'cancelled' ? <CloseCircleOutlined />
                   : undefined;
        return (
          <Tag color={cfg.color} icon={icon} style={{ fontSize: 11, fontWeight: 500 }}>
            {cfg.label}
          </Tag>
        );
      },
    },
    {
      title: 'Thời gian',
      dataIndex: 'created_at',
      key: 'time',
      width: 140,
      sorter: (a, b) => a.created_at.localeCompare(b.created_at),
      defaultSortOrder: 'descend',
      render: (v: string) => (
        <Text style={{ fontSize: 11, color: '#94a3b8' }}>{v}</Text>
      ),
    },
  ];

  // Modal content
  const renderModalContent = () => {
    if (!selectedRecord) return null;
    const isDebt = selectedRecord.amount < 0;
    return (
      <Form form={form} layout="vertical">
        {/* Summary */}
        <div style={{
          padding: '12px 16px',
          background: '#f8fafc',
          borderRadius: 8,
          border: '1px solid #e2e8f0',
          marginBottom: 20,
          display: 'flex',
          gap: 24,
        }}>
          <div>
            <Text type="secondary" style={{ fontSize: 11 }}>Mã giao dịch</Text>
            <div><Text strong style={{ fontFamily: 'monospace' }}>{selectedRecord.transaction_code}</Text></div>
          </div>
          <div>
            <Text type="secondary" style={{ fontSize: 11 }}>Cổng thanh toán</Text>
            <div><Text strong>{selectedRecord.gateway_name}</Text></div>
          </div>
          <div>
            <Text type="secondary" style={{ fontSize: 11 }}>Số tiền</Text>
            <div>
              <Text strong style={{ color: isDebt ? '#dc2626' : '#16a34a', fontSize: 15 }}>
                {isDebt ? '−' : '+'}{formatCurrency(selectedRecord.amount)}
              </Text>
            </div>
          </div>
        </div>

        {isDebt ? (
          <>
            <Form.Item label="Số tài khoản nhận">
              <Input disabled value="1234567890" />
            </Form.Item>
            <Form.Item label="Ngân hàng">
              <Input disabled value="Vietcombank" />
            </Form.Item>
            <Form.Item label="Nội dung chuyển khoản">
              <Input disabled value={`NAP ${selectedRecord.transaction_code} ${selectedRecord.user_id}`} />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item label="Số tài khoản rút" name="withdraw_account" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập số tài khoản" />
            </Form.Item>
            <Form.Item label="Ngân hàng" name="withdraw_bank" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập tên ngân hàng" />
            </Form.Item>
            <Form.Item label="Chủ tài khoản" name="account_holder" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập tên chủ tài khoản" />
            </Form.Item>
          </>
        )}
        <Form.Item label="Ghi chú" name="note">
          <Input.TextArea placeholder="Ghi chú thêm..." rows={2} />
        </Form.Item>
      </Form>
    );
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 52px)', overflow: 'hidden' }}>

      {/* ── Left: Calendar Sidebar ── */}
      <aside style={{
        width: 172,
        flexShrink: 0,
        background: '#fff',
        borderRight: '1px solid #e2e8f0',
        overflowY: 'auto',
      }}>
        <SideCalendar />
      </aside>

      {/* ── Right: Main content ── */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

        {/* Sub-header: title + filter tabs */}
        <div style={{
          background: '#fff',
          borderBottom: '1px solid #e2e8f0',
          padding: '0 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 0,
          flexShrink: 0,
          height: 44,
        }}>
          {[
            { key: 'all',       label: 'Tất cả' },
            { key: 'pending',   label: 'Đang xử lý' },
            { key: 'completed', label: 'Hoàn thành' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => { setFilterView(tab.key); setCurrentPage(1); }}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '0 16px',
                height: 44,
                fontSize: 13,
                fontWeight: filterView === tab.key ? 600 : 400,
                color: filterView === tab.key ? '#2563eb' : '#64748b',
                borderBottom: filterView === tab.key ? '2px solid #2563eb' : '2px solid transparent',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
              {tab.key === 'pending' && (
                <span style={{
                  marginLeft: 6, fontSize: 10, fontWeight: 700,
                  background: '#fef3c7', color: '#d97706',
                  padding: '1px 5px', borderRadius: 10,
                }}>
                  {data.filter(d => d.status === 'pending').length}
                </span>
              )}
            </button>
          ))}

          <div style={{ flex: 1 }} />

          {/* Type filter */}
          <Select
            value={filterType}
            onChange={v => { setFilterType(v); setCurrentPage(1); }}
            size="small"
            style={{ width: 120 }}
            options={[
              { value: 'all',      label: 'Tất cả loại' },
              { value: 'deposit',  label: 'Nạp tiền' },
              { value: 'withdraw', label: 'Rút tiền' },
            ]}
          />
        </div>

        {/* Toolbar */}
        <div style={{
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
          padding: '7px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexShrink: 0,
        }}>
          {isAdmin && (
            <Button
              size="small"
              type="primary"
              icon={<PlusOutlined />}
              style={{ fontSize: 12 }}
              onClick={() => message.info('Tính năng đang phát triển')}
            >
              Tạo mới
            </Button>
          )}

          <Button
            size="small"
            icon={<ReloadOutlined />}
            style={{ fontSize: 12 }}
            onClick={fetchData}
            loading={loading}
          >
            Làm mới
          </Button>

          <Button
            size="small"
            icon={<ExportOutlined />}
            style={{ fontSize: 12 }}
            onClick={() => message.info('Tính năng đang phát triển')}
          >
            Xuất Excel
          </Button>

          {selectedRows.length > 0 && (
            <Tag color="blue" style={{ fontSize: 12, margin: 0 }}>
              Đã chọn {selectedRows.length} dòng
            </Tag>
          )}

          <div style={{ flex: 1 }} />

          {/* Pagination controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
            <FilterOutlined style={{ fontSize: 11 }} />
            <span>
              {filteredData.length === 0 ? '0' : `${(currentPage - 1) * pageSize + 1}–${Math.min(currentPage * pageSize, filteredData.length)}`}
              {' / '}{filteredData.length} bản ghi
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{
                background: 'none', border: '1px solid #e2e8f0', borderRadius: 4,
                cursor: currentPage === 1 ? 'default' : 'pointer',
                color: currentPage === 1 ? '#cbd5e1' : '#2563eb',
                width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <LeftOutlined style={{ fontSize: 10 }} />
            </button>
            <span style={{ fontWeight: 600, color: '#1e293b', minWidth: 20, textAlign: 'center' }}>
              {currentPage}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              style={{
                background: 'none', border: '1px solid #e2e8f0', borderRadius: 4,
                cursor: currentPage >= totalPages ? 'default' : 'pointer',
                color: currentPage >= totalPages ? '#cbd5e1' : '#2563eb',
                width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <RightOutlined style={{ fontSize: 10 }} />
            </button>
            <Select
              value={pageSize}
              onChange={v => { setPageSize(v); setCurrentPage(1); }}
              size="small"
              style={{ width: 72 }}
              options={[10, 25, 50, 100].map(n => ({ value: n, label: `${n} / trang` }))}
            />
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          <Spin spinning={loading}>
            <Table
              columns={columns}
              dataSource={paginatedData}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 1000 }}
              style={{ background: '#fff' }}
              rowClassName={(_, i) => i % 2 === 0 ? 'row-even' : 'row-odd'}
            />
          </Spin>
        </div>
      </div>

      {/* ── Process Modal ── */}
      <Modal
        title={
          <Space>
            {selectedRecord?.amount && selectedRecord.amount < 0
              ? '💳 Xử lý nạp tiền'
              : '🏦 Xử lý rút tiền'}
          </Space>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>Huỷ</Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleSubmit}
            danger={!!(selectedRecord?.amount && selectedRecord.amount < 0)}
          >
            Xác nhận xử lý
          </Button>,
        ]}
        width={500}
      >
        {renderModalContent()}
      </Modal>
    </div>
  );
};

export default DebtReconciliation;
