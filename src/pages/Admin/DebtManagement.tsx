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
  ClockCircleOutlined,
  PlusCircleOutlined,
  MinusCircleOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { debtsApi, type DebtRecord, type DebtStats } from '../../services/api';

const { Title, Text } = Typography;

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
    return new Intl.NumberFormat('vi-VN').format(Math.abs(amount)) + ' ₫';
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
      title: 'Mã GD',
      dataIndex: 'transaction_code',
      key: 'transaction_code',
      width: 100,
      render: (code: string) => <Text strong>{code}</Text>,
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
    },
    {
      title: 'Loại',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      width: 80,
      render: (type: string) => (
        <Tag color={type === 'deposit' ? 'blue' : 'orange'}>
          {type === 'deposit' ? 'Nạp' : 'Rút'}
        </Tag>
      ),
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      key: 'amount',
      width: 130,
      align: 'right',
      render: (amount: number) => (
        <Text strong style={{ color: amount >= 0 ? '#16a34a' : '#dc2626' }}>
          {amount >= 0 ? '+' : '-'}{formatCurrency(amount)}
        </Text>
      ),
    },
    {
      title: 'User',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 80,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status: string) => (
        status === 'completed' ? (
          <Tag icon={<CheckCircleOutlined />} color="success">Xong</Tag>
        ) : (
          <Tag icon={<ClockCircleOutlined />} color="warning">Chờ</Tag>
        )
      ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 150,
      render: (_, record) => (
        <Space size={4}>
          {record.status === 'pending' && (
            <Button
              type="primary"
              size="small"
              danger={record.amount < 0}
              icon={record.amount < 0 ? <PlusCircleOutlined /> : <MinusCircleOutlined />}
              onClick={() => handleProcess(record)}
            />
          )}
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Xóa giao dịch này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const StatCard = ({ title, value, color, icon }: { title: string; value: string; color: string; icon: React.ReactNode }) => (
    <div style={{
      padding: 20,
      background: '#fff',
      borderRadius: 12,
      border: '1px solid #e2e8f0',
    }}>
      <Space>
        <div style={{
          width: 40,
          height: 40,
          borderRadius: 8,
          background: color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {icon}
        </div>
        <div>
          <Text type="secondary" style={{ fontSize: 12 }}>{title}</Text>
          <div><Text strong style={{ fontSize: 18 }}>{value}</Text></div>
        </div>
      </Space>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <Title level={3} style={{ marginBottom: 4 }}>Quản lý dư nợ</Title>
          <Text type="secondary">CRUD đầy đủ - Admin only</Text>
        </div>
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Thêm mới
          </Button>
          <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
            Làm mới
          </Button>
        </Space>
      </div>

      <Spin spinning={loading}>
        {/* Stats */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={6}>
            <StatCard 
              title="Tổng" 
              value={String(stats?.total ?? 0)}
              color="#eff6ff"
              icon={<DollarOutlined style={{ color: '#3b82f6' }} />}
            />
          </Col>
          <Col xs={6}>
            <StatCard 
              title="Chờ xử lý" 
              value={String(stats?.pendingCount ?? 0)}
              color="#fef3c7"
              icon={<ClockCircleOutlined style={{ color: '#d97706' }} />}
            />
          </Col>
          <Col xs={6}>
            <StatCard 
              title="Tổng nợ" 
              value={formatCurrency(stats?.totalDebt ?? 0)}
              color="#fee2e2"
              icon={<DollarOutlined style={{ color: '#dc2626' }} />}
            />
          </Col>
          <Col xs={6}>
            <StatCard 
              title="Tổng dư" 
              value={formatCurrency(stats?.totalCredit ?? 0)}
              color="#dcfce7"
              icon={<DollarOutlined style={{ color: '#16a34a' }} />}
            />
          </Col>
        </Row>

        <Card>
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ 
              pageSize: 10,
              showTotal: (total) => `Tổng ${total} giao dịch`,
            }}
            scroll={{ x: 950 }}
          />
        </Card>
      </Spin>

      {/* Create/Edit Modal */}
      <Modal
        title={modalMode === 'create' ? 'Thêm giao dịch mới' : 'Sửa giao dịch'}
        open={modalMode === 'create' || modalMode === 'edit'}
        onCancel={() => setModalMode(null)}
        footer={[
          <Button key="cancel" onClick={() => setModalMode(null)}>Hủy</Button>,
          <Button key="submit" type="primary" loading={submitting} onClick={handleSubmitCreateEdit}>
            {modalMode === 'create' ? 'Tạo mới' : 'Lưu'}
          </Button>,
        ]}
        width={520}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Row gutter={16}>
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

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="Cổng thanh toán" name="gateway_name" rules={[{ required: true, message: 'Bắt buộc' }]}>
                <Select
                  placeholder="Chọn cổng"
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

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="Loại GD" name="transaction_type" rules={[{ required: true }]}>
                <Select
                  options={[
                    { value: 'deposit', label: 'Nạp tiền' },
                    { value: 'withdraw', label: 'Rút tiền' },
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
                <InputNumber style={{ width: '100%' }} placeholder="500000" min={0} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Process Modal */}
      <Modal
        title={selectedRecord?.amount && selectedRecord.amount < 0 ? 'Nạp tiền thanh khoản' : 'Rút tiền thanh khoản'}
        open={modalMode === 'process'}
        onCancel={() => setModalMode(null)}
        footer={[
          <Button key="cancel" onClick={() => setModalMode(null)}>Hủy</Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleSubmitProcess}
            danger={selectedRecord?.amount ? selectedRecord.amount < 0 : false}
          >
            Xác nhận
          </Button>,
        ]}
        width={480}
      >
        {selectedRecord && (
          <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
            <div style={{
              padding: 16,
              background: '#f8fafc',
              borderRadius: 8,
              marginBottom: 24,
            }}>
              <Row gutter={16}>
                <Col span={12}>
                  <Text type="secondary">Mã giao dịch</Text>
                  <div><Text strong>{selectedRecord.transaction_code}</Text></div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Số tiền</Text>
                  <div>
                    <Text strong style={{ color: selectedRecord.amount < 0 ? '#dc2626' : '#16a34a', fontSize: 16 }}>
                      {formatCurrency(selectedRecord.amount)}
                    </Text>
                  </div>
                </Col>
              </Row>
            </div>

            {selectedRecord.amount < 0 ? (
              <>
                <Form.Item label="Số tài khoản nhận">
                  <Input disabled value="1234567890" />
                </Form.Item>
                <Form.Item label="Nội dung CK">
                  <Input disabled value={`NAP ${selectedRecord.transaction_code} ${selectedRecord.user_id}`} />
                </Form.Item>
              </>
            ) : (
              <>
                <Form.Item label="Số tài khoản rút" name="withdraw_account" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <Input placeholder="Nhập STK" />
                </Form.Item>
                <Form.Item label="Ngân hàng" name="withdraw_bank" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <Input placeholder="Nhập ngân hàng" />
                </Form.Item>
                <Form.Item label="Chủ tài khoản" name="account_holder" rules={[{ required: true, message: 'Bắt buộc' }]}>
                  <Input placeholder="Nhập tên" />
                </Form.Item>
              </>
            )}
            
            <Form.Item label="Ghi chú" name="note">
              <Input.TextArea placeholder="Ghi chú" rows={2} />
            </Form.Item>
          </Form>
        )}
      </Modal>
    </div>
  );
};

export default DebtManagement;
