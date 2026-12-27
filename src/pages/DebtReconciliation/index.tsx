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
  ExclamationCircleOutlined,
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
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(Math.abs(amount));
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
      
      message.success(
        selectedRecord.amount < 0
          ? 'Tạo giao dịch nạp tiền thành công!'
          : 'Tạo giao dịch rút tiền thành công!'
      );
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
      width: 110,
      render: (domain: string) => <Text style={{ color: '#8b949e' }}>{domain}</Text>,
    },
    {
      title: 'Loại',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      width: 80,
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
      width: 130,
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
      width: 80,
      render: (id: string) => <Text code>{id}</Text>,
    },
    {
      title: 'Action',
      key: 'action',
      width: 120,
      align: 'center',
      render: (_, record) => {
        if (record.status === 'completed') {
          return (
            <Tag 
              icon={<CheckCircleOutlined />} 
              color="success"
              style={{ borderRadius: 20 }}
            >
              Done
            </Tag>
          );
        }
        
        if (!isAdmin) {
          return (
            <Tag 
              icon={<ExclamationCircleOutlined />}
              style={{ borderRadius: 20 }}
            >
              Pending
            </Tag>
          );
        }
        
        const isDebt = record.amount < 0;
        return (
          <Button
            type="primary"
            size="small"
            style={{
              background: isDebt ? '#238636' : '#1f6feb',
              borderColor: isDebt ? '#238636' : '#1f6feb',
              borderRadius: 6,
            }}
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
              <Text style={{ color: '#8b949e', fontSize: 12 }}>Mã giao dịch</Text>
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
              label={<Text style={{ color: '#e6edf3' }}>Số tài khoản nhận</Text>}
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
              label={<Text style={{ color: '#e6edf3' }}>Số tài khoản rút</Text>}
              name="withdraw_account"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="Nhập STK" style={{ background: '#0d1117' }} />
            </Form.Item>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>Ngân hàng</Text>}
              name="withdraw_bank"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="Nhập ngân hàng" style={{ background: '#0d1117' }} />
            </Form.Item>
            <Form.Item
              label={<Text style={{ color: '#e6edf3' }}>Chủ tài khoản</Text>}
              name="account_holder"
              rules={[{ required: true, message: 'Required' }]}
            >
              <Input placeholder="Nhập tên chủ TK" style={{ background: '#0d1117' }} />
            </Form.Item>
          </>
        )}
        
        <Form.Item label={<Text style={{ color: '#e6edf3' }}>Ghi chú</Text>} name="note">
          <Input.TextArea 
            placeholder="Optional" 
            rows={2} 
            style={{ background: '#0d1117' }} 
          />
        </Form.Item>
      </Form>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <Title level={4} style={{ marginBottom: 4, color: '#e6edf3' }}>
            Đối soát dư nợ
          </Title>
          <Text style={{ color: '#8b949e' }}>
            {isAdmin ? 'Quản lý và xử lý giao dịch' : 'Xem danh sách giao dịch'}
          </Text>
        </div>
        <Button 
          icon={<ReloadOutlined />} 
          onClick={fetchData} 
          loading={loading}
          style={{ borderRadius: 6 }}
        >
          Refresh
        </Button>
      </div>

      <Spin spinning={loading}>
        {/* Stats */}
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col xs={8}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: 12 }}>Pending</Text>
              <div>
                <Text strong style={{ fontSize: 24, color: '#e6edf3' }}>
                  {stats?.pendingCount ?? 0}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={8}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: 12 }}>Total Debt</Text>
              <div>
                <Text strong style={{ fontSize: 18, color: '#f85149' }}>
                  {formatCurrency(stats?.totalDebt ?? 0)}
                </Text>
              </div>
            </Card>
          </Col>
          <Col xs={8}>
            <Card size="small" style={{ textAlign: 'center' }}>
              <Text style={{ color: '#8b949e', fontSize: 12 }}>Total Credit</Text>
              <div>
                <Text strong style={{ fontSize: 18, color: '#3fb950' }}>
                  {formatCurrency(stats?.totalCredit ?? 0)}
                </Text>
              </div>
            </Card>
          </Col>
        </Row>

        {/* Table */}
        <Card 
          title="Transactions"
          styles={{ header: { borderBottom: '1px solid #30363d' } }}
        >
          <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            size="small"
            pagination={{ 
              pageSize: 10, 
              showSizeChanger: true, 
              showTotal: (total) => <Text style={{ color: '#8b949e' }}>{total} records</Text>,
            }}
            scroll={{ x: 800 }}
          />
        </Card>
      </Spin>

      <Modal
        title={
          <Space>
            {selectedRecord?.amount && selectedRecord.amount < 0 ? (
              <PlusCircleOutlined style={{ color: '#3fb950' }} />
            ) : (
              <MinusCircleOutlined style={{ color: '#1f6feb' }} />
            )}
            {selectedRecord?.amount && selectedRecord.amount < 0
              ? 'Nạp tiền thanh khoản'
              : 'Rút tiền thanh khoản'}
          </Space>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" onClick={() => setModalVisible(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            loading={submitting}
            onClick={handleSubmit}
            style={{
              background: selectedRecord?.amount && selectedRecord.amount < 0 ? '#238636' : '#1f6feb',
              borderColor: selectedRecord?.amount && selectedRecord.amount < 0 ? '#238636' : '#1f6feb',
            }}
          >
            {selectedRecord?.amount && selectedRecord.amount < 0 ? 'Create Deposit' : 'Create Withdrawal'}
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
