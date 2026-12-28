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
  DownloadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  CalendarOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { debtsApi, type DebtRecord, type DebtStats } from '../../services/api';
import { useAuthContext } from '../../context/AuthContext';

const { Text } = Typography;

// Status config
const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  completed:   { label: 'Completed',   color: '#389e0d' },
  pending:     { label: 'In Progress', color: '#1677ff' },
  cancelled:   { label: 'Canceled',    color: '#8c8c8c' },
  close:       { label: 'Close',       color: '#262626' },
};

const STAGE_CONFIG: Record<string, { label: string; color: string }> = {
  implementation: { label: 'Implementation', color: '#1677ff' },
  close:          { label: 'Close',          color: '#262626' },
  review:         { label: 'Review',         color: '#faad14' },
};

// Extend DebtRecord with display fields
interface ChangeRecord extends DebtRecord {
  changeOwner?: string;
  category?: string;
  priority?: string;
  changeType?: string;
  stage?: string;
  scheduledStart?: string;
}

const MOCK_OWNERS = [
  'Nguyen Duc Viet (K.CNT ...)',
  'Tran Trung Kien (K.CNT ...',
];

const MOCK_CATEGORIES = [
  '4.38-Số hóa quy trình ...',
  '99.12-Dịch vụ khác',
];

function enrichRecord(r: DebtRecord, idx: number): ChangeRecord {
  const stages = ['close', 'implementation', 'review', 'close', 'close'];
  return {
    ...r,
    changeOwner: MOCK_OWNERS[idx % MOCK_OWNERS.length],
    category: MOCK_CATEGORIES[idx % MOCK_CATEGORIES.length],
    priority: '—',
    changeType: 'Normal',
    stage: stages[idx % stages.length],
    scheduledStart: r.created_at,
  };
}

// Mini Calendar (left panel)
const SideCalendar = () => {
  const [current, setCurrent] = useState(dayjs());
  const today = dayjs();

  const startOfMonth = current.startOf('month');
  const daysInMonth = current.daysInMonth();
  const startDow = startOfMonth.day(); // 0=Sun

  // Build grid: Mon-Sun
  const headers = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const cells: (number | null)[] = [];
  // offset: startDow=0(Sun)->6, 1(Mon)->0, ...
  const offset = (startDow + 6) % 7;
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  // Mock events
  const events: Record<number, { color: string; label: string }[]> = {
    28: [
      { color: '#1677ff', label: 'Thực hiện Internal S...' },
      { color: '#52c41a', label: '[SOC] - Kế hoạch CA ...' },
      { color: '#faad14', label: '[0Dos]- Tối ưu chính...' },
    ],
  };

  return (
    <div style={{ padding: 12 }}>
      {/* Month header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <button
          onClick={() => setCurrent(c => c.subtract(1, 'month'))}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1677ff', fontSize: 14 }}
        >
          <LeftOutlined />
        </button>
        <Text strong style={{ fontSize: 13 }}>{current.format('MMMM YYYY')}</Text>
        <button
          onClick={() => setCurrent(c => c.add(1, 'month'))}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#1677ff', fontSize: 14 }}
        >
          <RightOutlined />
        </button>
      </div>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1, marginBottom: 2 }}>
        {headers.map(h => (
          <div key={h} style={{ textAlign: 'center', fontSize: 11, color: '#8c8c8c', fontWeight: 600, padding: '2px 0' }}>
            {h}
          </div>
        ))}
      </div>

      {/* Weeks */}
      {weeks.map((week, wi) => (
        <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 1 }}>
          {week.map((day, di) => {
            const isToday = day !== null && current.month() === today.month() && current.year() === today.year() && day === today.date();
            const isSelected = day === 28 && current.month() === today.month();
            return (
              <div
                key={di}
                style={{
                  textAlign: 'center',
                  fontSize: 12,
                  padding: '3px 2px',
                  borderRadius: 4,
                  cursor: day ? 'pointer' : 'default',
                  background: isSelected ? '#1677ff' : isToday ? '#e6f4ff' : 'transparent',
                  color: isSelected ? '#fff' : isToday ? '#1677ff' : day ? '#1e293b' : 'transparent',
                  fontWeight: isToday || isSelected ? 700 : 400,
                }}
              >
                {day ?? ''}
              </div>
            );
          })}
        </div>
      ))}

      {/* Event section */}
      <div style={{ marginTop: 12, borderTop: '1px solid #f0f0f0', paddingTop: 8 }}>
        <Text style={{ fontSize: 11, color: '#8c8c8c', display: 'block', marginBottom: 6 }}>
          Monday, {today.format('MMMM D')}
        </Text>
        {(events[today.date()] ?? events[28]).map((ev, i) => (
          <div key={i} style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            marginBottom: 4,
            fontSize: 11,
            color: '#1e293b',
            cursor: 'pointer',
          }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: ev.color, flexShrink: 0 }} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ev.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

const DebtReconciliation = () => {
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'admin';

  const [data, setData] = useState<ChangeRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<ChangeRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  // Toolbar state
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [pageSize, setPageSize] = useState(25);
  const [currentPage, setCurrentPage] = useState(1);
  const [filterView, setFilterView] = useState('All My Changes');
  const [technicianFilter, setTechnicianFilter] = useState('-- Select Technician --');
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const debts = await debtsApi.getAll();
      setData(debts.map((r, i) => enrichRecord(r, i)));
    } catch {
      message.error('Không thể tải dữ liệu');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN').format(Math.abs(amount)) + ' ₫';

  const handleAction = (record: ChangeRecord) => {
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

  const getStatusTag = (status: string) => {
    const cfg = STATUS_CONFIG[status] ?? { label: status, color: '#8c8c8c' };
    const icon = status === 'completed' ? <CheckCircleOutlined /> :
                 status === 'pending'   ? <ClockCircleOutlined /> :
                 status === 'cancelled' ? <CloseCircleOutlined /> : null;
    return (
      <Tag color={cfg.color} icon={icon} style={{ fontSize: 11 }}>
        {cfg.label}
      </Tag>
    );
  };

  const getStageTag = (stage: string) => {
    const cfg = STAGE_CONFIG[stage] ?? { label: stage, color: '#8c8c8c' };
    return <Tag color={cfg.color} style={{ fontSize: 11 }}>{cfg.label}</Tag>;
  };

  const columns: ColumnsType<ChangeRecord> = [
    {
      title: '',
      key: 'checkbox',
      width: 36,
      render: (_, record) => (
        <Checkbox
          checked={selectedRows.includes(record.id)}
          onChange={e => {
            setSelectedRows(prev =>
              e.target.checked ? [...prev, record.id] : prev.filter(id => id !== record.id)
            );
          }}
        />
      ),
    },
    {
      title: '',
      key: 'icons',
      width: 50,
      render: () => (
        <Space size={4}>
          <span style={{ fontSize: 14, color: '#faad14' }}>⭐</span>
          <span style={{ fontSize: 13, color: '#1677ff' }}>📋</span>
        </Space>
      ),
    },
    {
      title: 'Title',
      dataIndex: 'transaction_code',
      key: 'title',
      render: (code: string, record) => (
        <Tooltip title={`${record.transaction_code} - ${record.gateway_name} - ${record.domain}`}>
          <a
            onClick={() => handleAction(record)}
            style={{ color: '#1677ff', fontSize: 13, cursor: 'pointer' }}
          >
            {`[LPD ${record.transaction_type === 'deposit' ? 'Thẻ chấp' : 'Tin chấp'}] [${record.gateway_name}] - ${record.domain} - ${record.transaction_code}`
              .slice(0, 70) + '...'}
          </a>
        </Tooltip>
      ),
    },
    {
      title: 'ChangeOwner',
      dataIndex: 'changeOwner',
      key: 'changeOwner',
      width: 160,
      render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text>,
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 170,
      render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text>,
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      width: 60,
      align: 'center',
      render: (v: string) => <Text style={{ fontSize: 12 }}>{v}</Text>,
    },
    {
      title: 'Change Type',
      dataIndex: 'changeType',
      key: 'changeType',
      width: 90,
      render: (v: string) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <div style={{ width: 10, height: 10, background: '#d9d9d9', borderRadius: 2 }} />
          <Text style={{ fontSize: 12 }}>{v}</Text>
        </div>
      ),
    },
    {
      title: 'Stage',
      dataIndex: 'stage',
      key: 'stage',
      width: 120,
      render: (v: string) => getStageTag(v),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (v: string) => getStatusTag(v),
    },
    {
      title: 'Scheduled Start Time',
      dataIndex: 'scheduledStart',
      key: 'scheduledStart',
      width: 170,
      sorter: true,
      render: (v: string) => (
        <Text style={{ fontSize: 12, color: '#595959' }}>{v}</Text>
      ),
    },
  ];

  const paginatedData = data.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const renderModalContent = () => {
    if (!selectedRecord) return null;
    const isDebt = selectedRecord.amount < 0;
    return (
      <Form form={form} layout="vertical">
        <div style={{ padding: 16, background: '#f8fafc', borderRadius: 8, marginBottom: 24 }}>
          <Space size={32}>
            <div>
              <Text type="secondary">Mã giao dịch</Text>
              <div><Text strong>{selectedRecord.transaction_code}</Text></div>
            </div>
            <div>
              <Text type="secondary">Số tiền</Text>
              <div>
                <Text strong style={{ color: isDebt ? '#dc2626' : '#16a34a', fontSize: 16 }}>
                  {formatCurrency(selectedRecord.amount)}
                </Text>
              </div>
            </div>
          </Space>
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
          <Input.TextArea placeholder="Ghi chú (tùy chọn)" rows={2} />
        </Form.Item>
      </Form>
    );
  };

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 48px)', overflow: 'hidden' }}>
      {/* Left sidebar - Calendar */}
      <aside style={{
        width: 180,
        flexShrink: 0,
        background: '#fff',
        borderRight: '1px solid #e8e8e8',
        overflowY: 'auto',
        fontSize: 12,
      }}>
        <SideCalendar />
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', background: '#fafafa' }}>
        {/* Sub-header / View switcher */}
        <div style={{
          background: '#fff',
          borderBottom: '1px solid #e8e8e8',
          padding: '8px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexShrink: 0,
        }}>
          <Select
            value={filterView}
            onChange={setFilterView}
            size="small"
            style={{ width: 170 }}
            options={[
              { value: 'All My Changes', label: 'All My Changes' },
              { value: 'All Changes', label: 'All Changes' },
              { value: 'Pending Changes', label: 'Pending Changes' },
            ]}
            suffixIcon={<span style={{ fontSize: 10 }}>▼</span>}
            variant="borderless"
            styles={{ popup: { root: { minWidth: 180 } } }}
          />

          <div style={{ display: 'flex', border: '1px solid #d9d9d9', borderRadius: 4, overflow: 'hidden' }}>
            <button
              onClick={() => setViewMode('calendar')}
              style={{
                padding: '3px 10px',
                background: viewMode === 'calendar' ? '#e6f4ff' : '#fff',
                border: 'none',
                cursor: 'pointer',
                fontSize: 12,
                color: viewMode === 'calendar' ? '#1677ff' : '#595959',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <CalendarOutlined /> Calendar View
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div style={{
          background: '#fff',
          borderBottom: '1px solid #e8e8e8',
          padding: '6px 16px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          flexShrink: 0,
          flexWrap: 'wrap',
        }}>
          {/* Left action buttons */}
          <Button
            size="small"
            icon={<PlusOutlined />}
            type="primary"
            style={{ fontSize: 12 }}
            onClick={() => message.info('Tính năng đang phát triển')}
          >
            New Change
          </Button>

          <Button
            size="small"
            icon={<DownloadOutlined />}
            style={{ fontSize: 12 }}
            onClick={() => message.info('Tính năng đang phát triển')}
          >
            Pick Up
          </Button>

          <Select
            value={technicianFilter}
            onChange={setTechnicianFilter}
            size="small"
            style={{ width: 170 }}
            options={[
              { value: '-- Select Technician --', label: '-- Select Technician --' },
              { value: 'Nguyen Duc Viet', label: 'Nguyen Duc Viet' },
              { value: 'Tran Trung Kien', label: 'Tran Trung Kien' },
            ]}
          />

          <Button
            size="small"
            style={{ fontSize: 12 }}
            onClick={() => message.info('Assigned')}
          >
            Assign
          </Button>

          <div style={{ flex: 1 }} />

          {/* Pagination info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#595959' }}>
            <span>
              {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, data.length)} of {data.length} |
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: currentPage === 1 ? '#d9d9d9' : '#1677ff', padding: '0 2px' }}
            >
              <LeftOutlined />
            </button>
            <button
              onClick={() => setCurrentPage(p => Math.min(Math.ceil(data.length / pageSize), p + 1))}
              disabled={currentPage >= Math.ceil(data.length / pageSize)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: currentPage >= Math.ceil(data.length / pageSize) ? '#d9d9d9' : '#1677ff', padding: '0 2px' }}
            >
              <RightOutlined />
            </button>
            <span>Show</span>
            <Select
              value={pageSize}
              onChange={v => { setPageSize(v); setCurrentPage(1); }}
              size="small"
              style={{ width: 60 }}
              options={[
                { value: 10, label: '10' },
                { value: 25, label: '25' },
                { value: 50, label: '50' },
                { value: 100, label: '100' },
              ]}
            />
            <span>per page</span>
          </div>
        </div>

        {/* Table */}
        <div style={{ flex: 1, overflow: 'auto', padding: '0' }}>
          <Spin spinning={loading}>
            <Table
              columns={columns}
              dataSource={paginatedData}
              rowKey="id"
              pagination={false}
              size="small"
              scroll={{ x: 1100 }}
              style={{ background: '#fff' }}
              rowClassName={(_, index) => index % 2 === 0 ? 'row-even' : 'row-odd'}
              onRow={(record) => ({
                style: { cursor: 'pointer', fontSize: 13 },
              })}
            />
          </Spin>
        </div>
      </div>

      {/* Process Modal */}
      <Modal
        title={selectedRecord?.amount && selectedRecord.amount < 0 ? 'Nạp tiền thanh khoản' : 'Rút tiền thanh khoản'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>Hủy</Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleSubmit}
            danger={selectedRecord?.amount ? selectedRecord.amount < 0 : false}
          >
            Xác nhận
          </Button>,
        ]}
        width={480}
      >
        {renderModalContent()}
      </Modal>
    </div>
  );
};

export default DebtReconciliation;
