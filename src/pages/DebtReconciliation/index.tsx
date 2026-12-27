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
  Descriptions,
  Spin,
} from 'antd';
import {
  PlusCircleOutlined,
  MinusCircleOutlined,
  CheckCircleOutlined,
  ReloadOutlined,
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
      fetchData(); // Reload data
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
      width: 60,
      align: 'center',
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã giao dịch',
      dataIndex: 'transaction_code',
      key: 'transaction_code',
      width: 120,
      render: (code: string) => <Text code>{code}</Text>,
    },
    {
      title: 'Tên cổng',
      dataIndex: 'gateway_name',
      key: 'gateway_name',
      width: 130,
    },
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain',
      width: 120,
      render: (domain: string) => <Text type="secondary">{domain}</Text>,
    },
    {
      title: 'Loại GD',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      width: 100,
      align: 'center',
      render: (type: string) => (
        <Tag color={type === 'deposit' ? 'blue' : 'orange'}>
          {type === 'deposit' ? 'Nạp' : 'Rút'}
        </Tag>
      ),
    },
    {
      title: 'Dư / Nợ',
      dataIndex: 'amount',
      key: 'amount',
      width: 140,
      align: 'right',
      render: (amount: number) => (
        <Text strong style={{ color: amount >= 0 ? '#52c41a' : '#ff4d4f' }}>
          {amount >= 0 ? '+' : '-'} {formatCurrency(amount)}
        </Text>
      ),
    },
    {
      title: 'ID User',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 90,
      render: (id: string) => <Text code>{id}</Text>,
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 130,
      align: 'center',
      render: (_, record) => {
        if (record.status === 'completed') {
          return (
            <Tag icon={<CheckCircleOutlined />} color="success">
              Đã xử lý
            </Tag>
          );
        }
        
        if (!isAdmin) {
          return <Tag>Chờ xử lý</Tag>;
        }
        
        // Âm = nợ → cần nạp tiền, Dương = dư → cần rút tiền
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

  // Modal content based on amount
  const renderModalContent = () => {
    if (!selectedRecord) return null;
    
    const isDebt = selectedRecord.amount < 0;
    
    return (
      <Form form={form} layout="vertical">
        <Descriptions column={1} size="small" bordered style={{ marginBottom: 16 }}>
          <Descriptions.Item label="Mã giao dịch">
            <Text code>{selectedRecord.transaction_code}</Text>
          </Descriptions.Item>
          <Descriptions.Item label="Số tiền">
            <Text strong style={{ color: isDebt ? '#ff4d4f' : '#52c41a' }}>
              {formatCurrency(selectedRecord.amount)}
            </Text>
          </Descriptions.Item>
          <Descriptions.Item label="Domain">{selectedRecord.domain}</Descriptions.Item>
          <Descriptions.Item label="User ID">{selectedRecord.user_id}</Descriptions.Item>
        </Descriptions>

        {isDebt ? (
          // Nợ → Nạp tiền: hiển thị STK để chuyển khoản
          <>
            <Form.Item
              label="Số tài khoản nhận"
              name="account_number"
              initialValue="1234567890"
            >
              <Input disabled />
            </Form.Item>
            <Form.Item
              label="Ngân hàng"
              name="bank_name"
              initialValue="Vietcombank"
            >
              <Input disabled />
            </Form.Item>
            <Form.Item
              label="Nội dung chuyển khoản"
              name="transfer_content"
              initialValue={`NAP ${selectedRecord.transaction_code} ${selectedRecord.user_id}`}
            >
              <Input disabled />
            </Form.Item>
            <Form.Item label="Ghi chú" name="note">
              <Input.TextArea placeholder="Ghi chú thêm (tùy chọn)" rows={2} />
            </Form.Item>
          </>
        ) : (
          // Dư → Rút tiền: nhập thông tin tài khoản cần rút
          <>
            <Form.Item
              label="Số tài khoản rút"
              name="withdraw_account"
              rules={[{ required: true, message: 'Vui lòng nhập STK cần rút' }]}
            >
              <Input placeholder="Nhập số tài khoản" />
            </Form.Item>
            <Form.Item
              label="Ngân hàng"
              name="withdraw_bank"
              rules={[{ required: true, message: 'Vui lòng nhập tên ngân hàng' }]}
            >
              <Input placeholder="Nhập tên ngân hàng" />
            </Form.Item>
            <Form.Item
              label="Chủ tài khoản"
              name="account_holder"
              rules={[{ required: true, message: 'Vui lòng nhập tên chủ TK' }]}
            >
              <Input placeholder="Nhập tên chủ tài khoản" />
            </Form.Item>
            <Form.Item label="Ghi chú" name="note">
              <Input.TextArea placeholder="Ghi chú thêm (tùy chọn)" rows={2} />
            </Form.Item>
          </>
        )}
      </Form>
    );
  };

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <Title level={4} style={{ marginBottom: 4 }}>Đối soát dư nợ</Title>
          <Text type="secondary">
            {isAdmin ? 'Quản lý và xử lý các giao dịch dư nợ' : 'Xem danh sách giao dịch dư nợ'}
          </Text>
        </div>
        <Button icon={<ReloadOutlined />} onClick={fetchData} loading={loading}>
          Làm mới
        </Button>
      </div>

      <Spin spinning={loading}>
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Space size="large" wrap>
            <Card size="small" style={{ minWidth: 150 }}>
              <Text type="secondary">Chờ xử lý</Text>
              <div><Text strong style={{ fontSize: 20 }}>{stats?.pendingCount ?? 0}</Text></div>
            </Card>
            <Card size="small" style={{ minWidth: 150 }}>
              <Text type="secondary">Tổng nợ</Text>
              <div><Text strong style={{ fontSize: 20, color: '#ff4d4f' }}>{formatCurrency(stats?.totalDebt ?? 0)}</Text></div>
            </Card>
            <Card size="small" style={{ minWidth: 150 }}>
              <Text type="secondary">Tổng dư</Text>
              <div><Text strong style={{ fontSize: 20, color: '#52c41a' }}>{formatCurrency(stats?.totalCredit ?? 0)}</Text></div>
            </Card>
          </Space>

          <Card title="Danh sách dư nợ" size="small">
            <Table
              columns={columns}
              dataSource={data}
              rowKey="id"
              size="small"
              pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Tổng ${total} bản ghi` }}
              scroll={{ x: 900 }}
            />
          </Card>
        </Space>
      </Spin>

      <Modal
        title={
          selectedRecord?.amount && selectedRecord.amount < 0
            ? '💰 Nạp tiền thanh khoản'
            : '💸 Rút tiền thanh khoản'
        }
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
            {selectedRecord?.amount && selectedRecord.amount < 0
              ? 'Tạo giao dịch nạp'
              : 'Tạo giao dịch rút'}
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
