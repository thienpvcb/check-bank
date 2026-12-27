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
  Popconfirm,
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
  SearchOutlined,
  FileExcelOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { debtsApi, type DebtRecord, type DebtStats } from '../../services/api';

const { Text } = Typography;

type ModalMode = 'create' | 'edit' | 'process' | null;

const DebtManagement = () => {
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
    return new Intl.NumberFormat('vi-VN').format(Math.abs(amount));
  };

  const handleCreate = () => {
    setSelectedRecord(null);
    form.resetFields();
    form.setFieldsValue({ transaction_type: 'deposit', is_debt: false });
    setModalMode('create');
  };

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

  const handleProcess = (record: DebtRecord) => {
    setSelectedRecord(record);
    form.resetFields();
    setModalMode('process');
  };

  const handleDelete = async (id: string) => {
    try {
      await debtsApi.delete(id);
      message.success('Đã xóa');
      fetchData();
    } catch (error) {
      message.error('Không thể xóa');
      console.error(error);
    }
  };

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

  const columns: ColumnsType<DebtRecord> = [
    {
      title: 'STT',
      key: 'stt',
      width: 45,
      align: 'center',
      fixed: 'left',
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã GD',
      dataIndex: 'transaction_code',
      key: 'transaction_code',
      width: 90,
      fixed: 'left',
      render: (code: string) => <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>{code}</Text>,
    },
    {
      title: 'Cổng',
      dataIndex: 'gateway_name',
      key: 'gateway_name',
      width: 100,
    },
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain',
      width: 90,
    },
    {
      title: 'Loại',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      width: 60,
      align: 'center',
      render: (type: string) => (
        <Tag color={type === 'deposit' ? 'blue' : 'orange'} style={{ margin: 0, fontSize: 10 }}>
          {type === 'deposit' ? 'Nạp' : 'Rút'}
        </Tag>
      ),
    },
    {
      title: 'Dư / Nợ',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      align: 'right',
      render: (amount: number) => (
        <Text strong style={{ color: amount >= 0 ? '#52c41a' : '#ff4d4f', fontSize: 12 }}>
          {amount >= 0 ? '' : '-'}{formatCurrency(amount)}
        </Text>
      ),
    },
    {
      title: 'User',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 60,
      render: (id: string) => <Text style={{ fontFamily: 'monospace', fontSize: 11 }}>{id}</Text>,
    },
    {
      title: 'TT',
      dataIndex: 'status',
      key: 'status',
      width: 60,
      align: 'center',
      render: (status: string) => (
        status === 'completed' ? (
          <Tag icon={<CheckCircleOutlined />} color="success" style={{ margin: 0, fontSize: 10, padding: '0 2px' }}>OK</Tag>
        ) : (
          <Tag icon={<ExclamationCircleOutlined />} color="warning" style={{ margin: 0, fontSize: 10, padding: '0 2px' }}>Chờ</Tag>
        )
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      align: 'center',
      fixed: 'right',
      render: (_, record) => (
        <Space size={2}>
          {record.status === 'pending' && (
            <Button
              type="primary"
              size="small"
              danger={record.amount < 0}
              icon={record.amount < 0 ? <PlusCircleOutlined /> : <MinusCircleOutlined />}
              onClick={() => handleProcess(record)}
              style={{ fontSize: 10, height: 20, padding: '0 4px' }}
            />
          )}
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            style={{ height: 20, width: 20, padding: 0 }}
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
              style={{ height: 20, width: 20, padding: 0 }}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const renderCreateEditForm = () => (
    <Form form={form} layout="vertical" size="small">
      <Row gutter={12}>
        <Col span={12}>
          <Form.Item label="Mã GD" name="transaction_code" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <Input placeholder="VD: TXN001" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="User ID" name="user_id" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <Input placeholder="VD: U001" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={12}>
          <Form.Item label="Cổng" name="gateway_name" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <Select
              placeholder="Chọn"
              options={[
                { value: 'VietcomBank', label: 'VietcomBank' },
                { value: 'Techcombank', label: 'Techcombank' },
                { value: 'MBBank', label: 'MBBank' },
                { value: 'BIDV', label: 'BIDV' },
                { value: 'VietinBank', label: 'VietinBank' },
                { value: 'ACB', label: 'ACB' },
                { value: 'VPBank', label: 'VPBank' },
                { value: 'MoMo', label: 'MoMo' },
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item label="Domain" name="domain" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <Input placeholder="VD: game1.vn" />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={12}>
        <Col span={8}>
          <Form.Item label="Loại GD" name="transaction_type" rules={[{ required: true }]}>
            <Select
              options={[
                { value: 'deposit', label: 'Nạp' },
                { value: 'withdraw', label: 'Rút' },
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Dư/Nợ" name="is_debt" rules={[{ required: true }]}>
            <Select
              options={[
                { value: false, label: 'Dư (+)' },
                { value: true, label: 'Nợ (-)' },
              ]}
            />
          </Form.Item>
        </Col>
        <Col span={8}>
          <Form.Item label="Số tiền" name="amount" rules={[{ required: true, message: 'Bắt buộc' }]}>
            <InputNumber
              style={{ width: '100%' }}
              placeholder="500000"
              min={0}
              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value?.replace(/,/g, '') as unknown as number}
            />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  );

  const renderProcessForm = () => {
    if (!selectedRecord) return null;
    const isDebt = selectedRecord.amount < 0;

    return (
      <Form form={form} layout="vertical" size="small">
        <Row gutter={12}>
          <Col span={12}>
            <Form.Item label="Mã GD">
              <Input disabled value={selectedRecord.transaction_code} />
            </Form.Item>
          </Col>
          <Col span={12}>
            <Form.Item label="Số tiền">
              <Input 
                disabled 
                value={formatCurrency(selectedRecord.amount)}
                style={{ color: isDebt ? '#ff4d4f' : '#52c41a', fontWeight: 600 }}
              />
            </Form.Item>
          </Col>
        </Row>

        {isDebt ? (
          <>
            <Form.Item label="STK nhận" initialValue="1234567890">
              <Input disabled />
            </Form.Item>
            <Form.Item label="Nội dung CK" initialValue={`NAP ${selectedRecord.transaction_code} ${selectedRecord.user_id}`}>
              <Input disabled />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item label="STK rút" name="withdraw_account" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập STK" />
            </Form.Item>
            <Form.Item label="Ngân hàng" name="withdraw_bank" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập ngân hàng" />
            </Form.Item>
            <Form.Item label="Chủ TK" name="account_holder" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập tên" />
            </Form.Item>
          </>
        )}
        
        <Form.Item label="Ghi chú" name="note">
          <Input.TextArea placeholder="Ghi chú" rows={2} />
        </Form.Item>
      </Form>
    );
  };

  return (
    <div>
      {/* Toolbar */}
      <div style={{
        marginBottom: 8,
        padding: '4px 8px',
        background: 'linear-gradient(to bottom, #fafafa 0%, #f0f0f0 100%)',
        border: '1px solid #d9d9d9',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 4,
      }}>
        <Space size={4} wrap>
          <Button 
            type="primary"
            size="small" 
            icon={<PlusOutlined />} 
            onClick={handleCreate}
          >
            Thêm mới
          </Button>
          <Button size="small" icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
            Làm mới
          </Button>
          <Button size="small" icon={<SearchOutlined />}>Tìm kiếm</Button>
          <Button size="small" icon={<FileExcelOutlined />}>Xuất Excel</Button>
        </Space>
        
        <Space size={16}>
          <Text style={{ fontSize: 11 }}>
            Tổng: <Text strong>{stats?.total ?? 0}</Text>
          </Text>
          <Text style={{ fontSize: 11 }}>
            Chờ: <Text strong style={{ color: '#faad14' }}>{stats?.pendingCount ?? 0}</Text>
          </Text>
          <Text style={{ fontSize: 11 }}>
            Nợ: <Text strong style={{ color: '#ff4d4f' }}>{formatCurrency(stats?.totalDebt ?? 0)}</Text>
          </Text>
          <Text style={{ fontSize: 11 }}>
            Dư: <Text strong style={{ color: '#52c41a' }}>{formatCurrency(stats?.totalCredit ?? 0)}</Text>
          </Text>
        </Space>
      </div>

      {/* Table */}
      <Spin spinning={loading}>
        <Card 
          size="small" 
          styles={{ body: { padding: 0 } }}
          title={
            <span style={{ fontSize: 13 }}>
              Quản lý dư nợ (Admin)
              <Text type="secondary" style={{ fontSize: 11, marginLeft: 8 }}>
                (Số dòng: {data.length})
              </Text>
            </span>
          }
        >
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            size="small"
            pagination={{ 
              pageSize: 15, 
              showSizeChanger: true,
              pageSizeOptions: ['10', '15', '20', '50'],
              showTotal: (total) => `Tổng: ${total}`,
              size: 'small',
            }}
            scroll={{ x: 850 }}
          />
        </Card>
      </Spin>

      {/* Create/Edit Modal */}
      <Modal
        title={modalMode === 'create' ? '➕ Thêm giao dịch mới' : '✏️ Sửa giao dịch'}
        open={modalMode === 'create' || modalMode === 'edit'}
        onCancel={() => setModalMode(null)}
        footer={[
          <Button key="cancel" size="small" onClick={() => setModalMode(null)}>Hủy</Button>,
          <Button key="submit" type="primary" size="small" loading={submitting} onClick={handleSubmitCreateEdit}>
            {modalMode === 'create' ? 'Tạo mới' : 'Lưu'}
          </Button>,
        ]}
        width={450}
      >
        {renderCreateEditForm()}
      </Modal>

      {/* Process Modal */}
      <Modal
        title={selectedRecord?.amount && selectedRecord.amount < 0 ? '💰 Nạp tiền' : '💸 Rút tiền'}
        open={modalMode === 'process'}
        onCancel={() => setModalMode(null)}
        footer={[
          <Button key="cancel" size="small" onClick={() => setModalMode(null)}>Hủy</Button>,
          <Button
            key="submit"
            type="primary"
            size="small"
            loading={submitting}
            onClick={handleSubmitProcess}
            danger={selectedRecord?.amount ? selectedRecord.amount < 0 : false}
          >
            Xử lý
          </Button>,
        ]}
        width={400}
      >
        {renderProcessForm()}
      </Modal>
    </div>
  );
};

export default DebtManagement;
