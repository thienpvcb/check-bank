import { useState, useEffect } from 'react';
import {
  Card,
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
  Row,
  Col,
} from 'antd';
import {
  PlusCircleOutlined,
  MinusCircleOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
  ClockCircleOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { debtsApi, type DebtRecord, type DebtStats } from '../../services/api';
import { useAuthContext } from '../../context/AuthContext';

const { Title, Text } = Typography;

const DebtReconciliation = () => {
  const { user } = useAuthContext();
  const isAdmin = user?.role === 'admin';
  
  const [data, setData] = useState<DebtRecord[]>([]);
  const [stats, setStats] = useState<DebtStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState<DebtRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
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

  const handleAction = (record: DebtRecord) => {
    if (!isAdmin) {
      message.warning('Chỉ Admin mới có quyền xử lý');
      return;
    }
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
      render: (d: string) => <Text type="secondary">{d}</Text>,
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
      title: '',
      key: 'action',
      width: 100,
      render: (_, record) => {
        if (record.status === 'completed') return null;
        if (!isAdmin) return <Text type="secondary">—</Text>;
        
        const isDebt = record.amount < 0;
        return (
          <Button
            type="primary"
            size="small"
            danger={isDebt}
            icon={isDebt ? <PlusCircleOutlined /> : <MinusCircleOutlined />}
            onClick={() => handleAction(record)}
          >
            {isDebt ? 'Nạp' : 'Rút'}
          </Button>
        );
      },
    },
  ];

  const renderModalContent = () => {
    if (!selectedRecord) return null;
    const isDebt = selectedRecord.amount < 0;

    return (
      <Form form={form} layout="vertical">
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
                <Text strong style={{ color: isDebt ? '#dc2626' : '#16a34a', fontSize: 16 }}>
                  {formatCurrency(selectedRecord.amount)}
                </Text>
              </div>
            </Col>
          </Row>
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
          <Title level={3} style={{ marginBottom: 4 }}>Đối soát dư nợ</Title>
          <Text type="secondary">
            {isAdmin ? 'Quản lý và xử lý giao dịch' : 'Xem danh sách giao dịch'}
          </Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
          Làm mới
        </Button>
      </div>

      <Spin spinning={loading}>
        {/* Stats */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={8}>
            <StatCard 
              title="Chờ xử lý" 
              value={String(stats?.pendingCount ?? 0)}
              color="#fef3c7"
              icon={<ClockCircleOutlined style={{ color: '#d97706' }} />}
            />
          </Col>
          <Col xs={8}>
            <StatCard 
              title="Tổng nợ" 
              value={formatCurrency(stats?.totalDebt ?? 0)}
              color="#fee2e2"
              icon={<DollarOutlined style={{ color: '#dc2626' }} />}
            />
          </Col>
          <Col xs={8}>
            <StatCard 
              title="Tổng dư" 
              value={formatCurrency(stats?.totalCredit ?? 0)}
              color="#dcfce7"
              icon={<DollarOutlined style={{ color: '#16a34a' }} />}
            />
          </Col>
        </Row>

        {/* Table */}
        <Card>
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            pagination={{ 
              pageSize: 10,
              showTotal: (total) => `Tổng ${total} giao dịch`,
            }}
            scroll={{ x: 900 }}
          />
        </Card>
      </Spin>

      <Modal
        title={selectedRecord?.amount && selectedRecord.amount < 0 ? 'Nạp tiền thanh khoản' : 'Rút tiền thanh khoản'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>
            Hủy
          </Button>,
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
