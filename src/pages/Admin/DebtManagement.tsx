import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Typography,
  Space,
  message,
  Spin,
  Row,
  Col,
  Grid,
  Popconfirm,
  Tooltip,
} from 'antd';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  ExclamationCircleOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { debtsApi, type DebtRecord, type DebtStats } from '../../services/api';

const { Title, Text } = Typography;
const { useBreakpoint } = Grid;

type ModalMode = 'create' | 'edit' | 'process' | null;

const DebtManagement = () => {
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  
  const [data, setData] = useState<DebtRecord[]>([]);
  const [stats, setStats] = useState<DebtStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<DebtRecord | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [debts, debtStats] = await Promise.all([
        debtsApi.getAll(),
        debtsApi.getStats(),
      ]);
      setData(debts);
      setStats(debtStats);
    } catch (error) {
      message.error('Không thể tải dữ liệu');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(Math.abs(amount));
  };

  const formatCurrencyShort = (amount: number) => {
    const abs = Math.abs(amount);
    if (abs >= 1000000) return `${(abs / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `${(abs / 1000).toFixed(0)}K`;
    return abs.toString();
  };

  // Open Create Modal
  const handleCreate = () => {
    setSelectedRecord(null);
    form.resetFields();
    form.setFieldsValue({
      transaction_type: 'deposit',
      amount: 0,
    });
    setModalMode('create');
  };

  // Open Edit Modal
  const handleEdit = (record: DebtRecord) => {
    setSelectedRecord(record);
    form.resetFields();
    form.setFieldsValue({
      transaction_code: record.transaction_code,
      gateway_name: record.gateway_name,
      domain: record.domain,
      transaction_type: record.transaction_type,
      amount: Math.abs(record.amount),
      user_id: record.user_id,
      is_debt: record.amount < 0,
    });
    setModalMode('edit');
  };

  // Open Process Modal
  const handleProcess = (record: DebtRecord) => {
    setSelectedRecord(record);
    form.resetFields();
    setModalMode('process');
  };

  // Delete
  const handleDelete = async (id: string) => {
    try {
      await debtsApi.delete(id);
      message.success('Đã xóa thành công');
      fetchData();
    } catch (error) {
      message.error('Không thể xóa');
      console.error(error);
    }
  };

  // Submit Create/Edit
  const handleSubmitCreateEdit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);

      const amount = values.is_debt ? -Math.abs(values.amount) : Math.abs(values.amount);

      if (modalMode === 'create') {
        await debtsApi.create({
          transaction_code: values.transaction_code,
          gateway_name: values.gateway_name,
          domain: values.domain,
          transaction_type: values.transaction_type,
          amount,
          user_id: values.user_id,
        });
        message.success('Tạo mới thành công');
      } else if (modalMode === 'edit' && selectedRecord) {
        // For edit, we delete and recreate (simple approach)
        // In real app, you'd have an update endpoint
        await debtsApi.delete(selectedRecord.id);
        await debtsApi.create({
          transaction_code: values.transaction_code,
          gateway_name: values.gateway_name,
          domain: values.domain,
          transaction_type: values.transaction_type,
          amount,
          user_id: values.user_id,
        });
        message.success('Cập nhật thành công');
      }

      setModalMode(null);
      fetchData();
    } catch (error) {
      message.error('Có lỗi xảy ra');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  // Submit Process
  const handleSubmitProcess = async () => {
    if (!selectedRecord) return;
    
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      
      await debtsApi.process(selectedRecord.id, {
        note: values.note,
        withdraw_account: values.withdraw_account,
        withdraw_bank: values.withdraw_bank,
        account_holder: values.account_holder,
      });
      
      message.success('Xử lý thành công');
      setModalMode(null);
      fetchData();
    } catch (error) {
      message.error('Có lỗi xảy ra');
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  // Mobile columns
  const mobileColumns: ColumnsType<DebtRecord> = [
    {
      title: 'Giao dịch',
      key: 'info',
      render: (_, record) => (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text code style={{ fontSize: 11 }}>{record.transaction_code}</Text>
            <Text strong style={{ color: record.amount >= 0 ? '#3fb950' : '#f85149' }}>
              {record.amount >= 0 ? '+' : '-'}{formatCurrencyShort(record.amount)}
            </Text>
          </div>
          <div style={{ marginTop: 4, color: '#8b949e', fontSize: 12 }}>
            {record.gateway_name} • {record.domain} • {record.user_id}
          </div>
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Space size={4}>
              <Tag 
                color={record.transaction_type === 'deposit' ? 'blue' : 'orange'}
                style={{ borderRadius: 20, fontSize: 10, margin: 0 }}
              >
                {record.transaction_type === 'deposit' ? 'Nạp' : 'Rút'}
              </Tag>
              {record.status === 'completed' && (
                <Tag icon={<CheckCircleOutlined />} color="success" style={{ borderRadius: 20, fontSize: 10, margin: 0 }}>
                  Done
                </Tag>
              )}
            </Space>
            <Space size={4}>
              {record.status === 'pending' && (
                <Button
                  type="primary"
                  size="small"
                  style={{
                    background: record.amount < 0 ? '#238636' : '#1f6feb',
                    borderColor: record.amount < 0 ? '#238636' : '#1f6feb',
                    borderRadius: 6,
                    fontSize: 10,
                    height: 22,
                    padding: '0 6px',
                  }}
                  onClick={() => handleProcess(record)}
                >
                  {record.amount < 0 ? 'Nạp' : 'Rút'}
                </Button>
              )}
              <Button
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleEdit(record)}
                style={{ height: 22, width: 22, padding: 0 }}
              />
              <Popconfirm
                title="Xóa giao dịch này?"
                onConfirm={() => handleDelete(record.id)}
                okText="Xóa"
                cancelText="Hủy"
              >
                <Button
                  size="small"
                  danger
                  icon={<DeleteOutlined />}
                  style={{ height: 22, width: 22, padding: 0 }}
                />
              </Popconfirm>
            </Space>
          </div>
        </div>
      ),
    },
  ];

  // Desktop columns
  const desktopColumns: ColumnsType<DebtRecord> = [
    {
      title: '#',
      key: 'stt',
      width: 50,
      align: 'center',
      render: (_, __, index) => <Text style={{ color: '#8b949e' }}>{index + 1}</Text>,
    },
    {
      title: 'Mã GD',
      dataIndex: 'transaction_code',
      key: 'transaction_code',
      width: 100,
      render: (code: string) => <Text code>{code}</Text>,
    },
    {
      title: 'Cổng',
      dataIndex: 'gateway_name',
      key: 'gateway_name',
      width: 120,
    },
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain',
      width: 100,
      render: (domain: string) => <Text style={{ color: '#8b949e' }}>{domain}</Text>,
    },
    {
      title: 'Loại',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      width: 70,
      align: 'center',
      render: (type: string) => (
        <Tag 
          color={type === 'deposit' ? 'blue' : 'orange'}
          style={{ borderRadius: 20, fontSize: 11 }}
        >
          {type === 'deposit' ? 'Nạp' : 'Rút'}
        </Tag>
      ),
    },
    {
      title: 'Dư / Nợ',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      align: 'right',
      render: (amount: number) => (
        <Text strong style={{ color: amount >= 0 ? '#3fb950' : '#f85149' }}>
          {amount >= 0 ? '+' : '-'} {formatCurrency(amount)}
        </Text>
      ),
    },
    {
      title: 'User',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 70,
      render: (id: string) => <Text code>{id}</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      align: 'center',
      render: (status: string) => (
        status === 'completed' ? (
          <Tag icon={<CheckCircleOutlined />} color="success" style={{ borderRadius: 20 }}>
            Done
          </Tag>
        ) : (
          <Tag icon={<ExclamationCircleOutlined />} style={{ borderRadius: 20 }}>
            Pending
          </Tag>
        )
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
      align: 'center',
      render: (_, record) => (
        <Space size={4}>
          {record.status === 'pending' && (
            <Tooltip title={record.amount < 0 ? 'Nạp tiền' : 'Rút tiền'}>
              <Button
                type="primary"
                size="small"
                style={{
                  background: record.amount < 0 ? '#238636' : '#1f6feb',
                  borderColor: record.amount < 0 ? '#238636' : '#1f6feb',
                  borderRadius: 6,
                }}
                icon={record.amount < 0 ? <PlusCircleOutlined /> : <MinusCircleOutlined />}
                onClick={() => handleProcess(record)}
              />
            </Tooltip>
          )}
          <Tooltip title="Sửa">
            <Button
              size="small"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              style={{ borderRadius: 6 }}
            />
          </Tooltip>
          <Popconfirm
            title="Xóa giao dịch này?"
            description="Hành động này không thể hoàn tác"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa">
              <Button
                size="small"
                danger
                icon={<DeleteOutlined />}
                style={{ borderRadius: 6 }}
              />
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Render Create/Edit Modal Content
  const renderCreateEditForm = () => (
    <Form form={form} layout="vertical" requiredMark={false}>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label={<Text style={{ color: '#e6edf3' }}>Mã giao dịch</Text>}
            name="transaction_code"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Input placeholder="VD: TXN001" style={{ background: '#0d1117' }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label={<Text style={{ color: '#e6edf3' }}>User ID</Text>}
            name="user_id"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Input placeholder="VD: U001" style={{ background: '#0d1117' }} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label={<Text style={{ color: '#e6edf3' }}>Tên cổng</Text>}
            name="gateway_name"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Select
              placeholder="Chọn cổng"
              style={{ background: '#0d1117' }}
              options={[
                { value: 'VietcomBank', label: 'VietcomBank' },
                { value: 'Techcombank', label: 'Techcombank' },
                { value: 'MBBank', label: 'MBBank' },
                { value: 'BIDV', label: 'BIDV' },
                { value: 'VietinBank', label: 'VietinBank' },
                { value: 'ACB', label: 'ACB' },
                { value: 'VPBank', label: 'VPBank' },
                { value: 'MoMo', label: 'MoMo' },
                { value: 'ZaloPay', label: 'ZaloPay' },
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label={<Text style={{ color: '#e6edf3' }}>Domain</Text>}
            name="domain"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Input placeholder="VD: game1.vn" style={{ background: '#0d1117' }} />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label={<Text style={{ color: '#e6edf3' }}>Loại giao dịch</Text>}
            name="transaction_type"
            rules={[{ required: true, message: 'Bắt buộc' }]}
          >
            <Select
              options={[
                { value: 'deposit', label: 'Nạp tiền' },
                { value: 'withdraw', label: 'Rút tiền' },
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label={<Text style={{ color: '#e6edf3' }}>Loại số dư</Text>}
            name="is_debt"
            rules={[{ required: true, message: 'Bắt buộc' }]}
            initialValue={false}
          >
            <Select
              options={[
                { value: false, label: '➕ Dư (dương)' },
                { value: true, label: '➖ Nợ (âm)' },
              ]}
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label={<Text style={{ color: '#e6edf3' }}>Số tiền (VND)</Text>}
        name="amount"
        rules={[{ required: true, message: 'Bắt buộc' }]}
      >
        <InputNumber
          style={{ width: '100%', background: '#0d1117' }}
          placeholder="500000"
          min={0}
          formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={(value) => value?.replace(/\$\s?|(,*)/g, '') as unknown as number}
        />
      </Form.Item>
    </Form>
  );

  // Render Process Modal Content
  const renderProcessForm = () => {
    if (!selectedRecord) return null;
    const isDebt = selectedRecord.amount < 0;

    return (
      <Form form={form} layout="vertical" requiredMark={false}>
        <div style={{ 
          padding: 16, 
          background: '#21262d', 
          borderRadius: 6, 
          marginBottom: 16,
          border: '1px solid #30363d',
        }}>
          <Row gutter={16}>
            <Col span={12}>
              <Text style={{ color: '#8b949e', fontSize: 12 }}>Mã GD</Text>
              <div><Text code>{selectedRecord.transaction_code}</Text></div>
            </Col>
            <Col span={12}>
              <Text style={{ color: '#8b949e', fontSize: 12 }}>Số tiền</Text>
              <div>
                <Text strong style={{ color: isDebt ? '#f85149' : '#3fb950' }}>
                  {formatCurrency(selectedRecord.amount)}
                </Text>
              </div>
            </Col>
          </Row>
        </div>

        {isDebt ? (
          <>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>STK nhận</Text>}
              name="account_number"
              initialValue="1234567890"
            >
              <Input disabled style={{ background: '#0d1117' }} />
            </Form.Item>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>Ngân hàng</Text>}
              name="bank_name"
              initialValue="Vietcombank"
            >
              <Input disabled style={{ background: '#0d1117' }} />
            </Form.Item>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>Nội dung CK</Text>}
              name="transfer_content"
              initialValue={`NAP ${selectedRecord.transaction_code} ${selectedRecord.user_id}`}
            >
              <Input disabled style={{ background: '#0d1117' }} />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>STK rút</Text>}
              name="withdraw_account"
              rules={[{ required: true, message: 'Bắt buộc' }]}
            >
              <Input placeholder="Nhập STK" style={{ background: '#0d1117' }} />
            </Form.Item>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>Ngân hàng</Text>}
              name="withdraw_bank"
              rules={[{ required: true, message: 'Bắt buộc' }]}
            >
              <Input placeholder="Nhập ngân hàng" style={{ background: '#0d1117' }} />
            </Form.Item>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>Chủ TK</Text>}
              name="account_holder"
              rules={[{ required: true, message: 'Bắt buộc' }]}
            >
              <Input placeholder="Nhập tên" style={{ background: '#0d1117' }} />
            </Form.Item>
          </>
        )}
        
        <Form.Item label={<Text style={{ color: '#e6edf3' }}>Ghi chú</Text>} name="note">
          <Input.TextArea placeholder="Optional" rows={2} style={{ background: '#0d1117' }} />
        </Form.Item>
      </Form>
    );
  };

  return (
    <div>
      {/* Header */}
      <div style={{ 
        marginBottom: 16, 
        display: 'flex', 
        flexDirection: isMobile ? 'column' : 'row',
        justifyContent: 'space-between', 
        alignItems: isMobile ? 'flex-start' : 'center',
        gap: 12,
      }}>
        <div>
          <Title level={4} style={{ marginBottom: 4, color: '#e6edf3', fontSize: isMobile ? 18 : 20 }}>
            Quản lý dư nợ
          </Title>
          <Text style={{ color: '#8b949e', fontSize: isMobile ? 12 : 14 }}>
            CRUD đầy đủ - Admin only
          </Text>
        </div>
        <Space size="small">
          <Button 
            type="primary"
            icon={<PlusOutlined />} 
            onClick={handleCreate}
            style={{ borderRadius: 6, background: '#238636', borderColor: '#238636' }}
            size={isMobile ? 'small' : 'middle'}
          >
            {isMobile ? '' : 'Thêm mới'}
          </Button>
          <Button 
            icon={<ReloadOutlined />} 
            onClick={fetchData} 
            loading={loading}
            style={{ borderRadius: 6 }}
            size={isMobile ? 'small' : 'middle'}
          />
        </Space>
      </div>

      <Spin spinning={loading}>
        {/* Stats */}
        <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
          <Col xs={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Total</Text>
              <div>
                <Text strong style={{ fontSize: isMobile ? 16 : 20, color: '#e6edf3' }}>
                  {stats?.total ?? 0}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Pending</Text>
              <div>
                <Text strong style={{ fontSize: isMobile ? 16 : 20, color: '#d29922' }}>
                  {stats?.pendingCount ?? 0}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Debt</Text>
              <div>
                <Text strong style={{ fontSize: isMobile ? 12 : 16, color: '#f85149' }}>
                  {isMobile ? formatCurrencyShort(stats?.totalDebt ?? 0) : formatCurrency(stats?.totalDebt ?? 0)}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={6}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: isMobile ? 10 : 12 }}>Credit</Text>
              <div>
                <Text strong style={{ fontSize: isMobile ? 12 : 16, color: '#3fb950' }}>
                  {isMobile ? formatCurrencyShort(stats?.totalCredit ?? 0) : formatCurrency(stats?.totalCredit ?? 0)}
                </Text>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Table */}
        <Card 
          title={isMobile ? null : "Danh sách giao dịch"}
          styles={{ 
            header: { borderBottom: '1px solid #30363d' },
            body: { padding: isMobile ? 8 : 24 },
          }}
        >
          <Table
            columns={isMobile ? mobileColumns : desktopColumns}
            dataSource={data}
            rowKey="id"
            size="small"
            pagination={{ 
              pageSize: isMobile ? 5 : 10, 
              showSizeChanger: !isMobile, 
              showTotal: isMobile ? undefined : (total) => <Text style={{ color: '#8b949e' }}>{total} records</Text>,
              size: 'small',
            }}
            scroll={isMobile ? undefined : { x: 900 }}
          />
        </Card>
      </Spin>

      {/* Create/Edit Modal */}
      <Modal
        title={
          <Space>
            {modalMode === 'create' ? <PlusOutlined /> : <EditOutlined />}
            {modalMode === 'create' ? 'Thêm giao dịch mới' : 'Sửa giao dịch'}
          </Space>
        }
        open={modalMode === 'create' || modalMode === 'edit'}
        onCancel={() => setModalMode(null)}
        footer={[
          <Button key="cancel" onClick={() => setModalMode(null)}>
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleSubmitCreateEdit}
            style={{ background: '#238636', borderColor: '#238636' }}
          >
            {modalMode === 'create' ? 'Tạo mới' : 'Lưu'}
          </Button>,
        ]}
        width={isMobile ? '95%' : 520}
        centered={isMobile}
      >
        {renderCreateEditForm()}
      </Modal>

      {/* Process Modal */}
      <Modal
        title={
          <Space>
            {selectedRecord?.amount && selectedRecord.amount < 0 ? (
              <PlusCircleOutlined style={{ color: '#3fb950' }} />
            ) : (
              <MinusCircleOutlined style={{ color: '#1f6feb' }} />
            )}
            {selectedRecord?.amount && selectedRecord.amount < 0 ? 'Nạp tiền' : 'Rút tiền'}
          </Space>
        }
        open={modalMode === 'process'}
        onCancel={() => setModalMode(null)}
        footer={[
          <Button key="cancel" onClick={() => setModalMode(null)}>
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleSubmitProcess}
            style={{
              background: selectedRecord?.amount && selectedRecord.amount < 0 ? '#238636' : '#1f6feb',
              borderColor: selectedRecord?.amount && selectedRecord.amount < 0 ? '#238636' : '#1f6feb',
            }}
          >
            Xử lý
          </Button>,
        ]}
        width={isMobile ? '95%' : 480}
        centered={isMobile}
      >
        {renderProcessForm()}
      </Modal>
    </div>
  );
};

export default DebtManagement;
