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
  SearchOutlined,
  FileExcelOutlined,
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { debtsApi, type DebtRecord, type DebtStats } from '../../services/api';
import { useAuthContext } from '../../context/AuthContext';

const { Text } = Typography;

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
    return new Intl.NumberFormat('vi-VN').format(Math.abs(amount));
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
      title: 'STT',
      key: 'stt',
      width: 45,
      align: 'center',
      fixed: 'left',
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Mã giao dịch',
      dataIndex: 'transaction_code',
      key: 'transaction_code',
      width: 100,
      fixed: 'left',
      render: (code: string) => <Text style={{ fontFamily: 'monospace' }}>{code}</Text>,
    },
    {
      title: 'Tên cổng',
      dataIndex: 'gateway_name',
      key: 'gateway_name',
      width: 110,
    },
    {
      title: 'Domain',
      dataIndex: 'domain',
      key: 'domain',
      width: 100,
    },
    {
      title: 'Loại GD',
      dataIndex: 'transaction_type',
      key: 'transaction_type',
      width: 70,
      align: 'center',
      render: (type: string) => (
        <Tag color={type === 'deposit' ? 'blue' : 'orange'} style={{ margin: 0 }}>
          {type === 'deposit' ? 'Nạp' : 'Rút'}
        </Tag>
      ),
    },
    {
      title: 'Dư / Nợ',
      dataIndex: 'amount',
      key: 'amount',
      width: 110,
      align: 'right',
      render: (amount: number) => (
        <Text strong style={{ color: amount >= 0 ? '#52c41a' : '#ff4d4f' }}>
          {amount >= 0 ? '' : '-'}{formatCurrency(amount)}
        </Text>
      ),
    },
    {
      title: 'ID User',
      dataIndex: 'user_id',
      key: 'user_id',
      width: 70,
      render: (id: string) => <Text style={{ fontFamily: 'monospace' }}>{id}</Text>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 90,
      align: 'center',
      render: (status: string) => (
        status === 'completed' ? (
          <Tag icon={<CheckCircleOutlined />} color="success" style={{ margin: 0 }}>Xong</Tag>
        ) : (
          <Tag icon={<ExclamationCircleOutlined />} color="warning" style={{ margin: 0 }}>Chờ</Tag>
        )
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 80,
      align: 'center',
      fixed: 'right',
      render: (_, record) => {
        if (record.status === 'completed') {
          return <Text type="secondary" style={{ fontSize: 11 }}>Đã xử lý</Text>;
        }
        
        if (!isAdmin) {
          return <Text type="secondary" style={{ fontSize: 11 }}>—</Text>;
        }
        
        const isDebt = record.amount < 0;
        return (
          <Button
            type="primary"
            size="small"
            danger={isDebt}
            icon={isDebt ? <PlusCircleOutlined /> : <MinusCircleOutlined />}
            onClick={() => handleAction(record)}
            style={{ fontSize: 11, height: 22, padding: '0 6px' }}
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
            <Form.Item label="STK nhận" name="account_number" initialValue="1234567890">
              <Input disabled />
            </Form.Item>
            <Form.Item label="Ngân hàng" name="bank_name" initialValue="Vietcombank">
              <Input disabled />
            </Form.Item>
            <Form.Item label="Nội dung CK" initialValue={`NAP ${selectedRecord.transaction_code} ${selectedRecord.user_id}`}>
              <Input disabled />
            </Form.Item>
          </>
        ) : (
          <>
            <Form.Item label="STK rút" name="withdraw_account" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập số tài khoản" />
            </Form.Item>
            <Form.Item label="Ngân hàng" name="withdraw_bank" rules={[{ required: true, message: 'Bắt buộc' }]}>
              <Input placeholder="Nhập tên ngân hàng" />
            </Form.Item>
            <Form.Item label="Chủ TK" name="account_holder" rules={[{ required: true, message: 'Bắt buộc' }]}>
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
            size="small" 
            icon={<ReloadOutlined />} 
            onClick={fetchData}
            loading={loading}
          >
            Làm mới
          </Button>
          <Button size="small" icon={<SearchOutlined />}>Tìm kiếm</Button>
          <Button size="small" icon={<FileExcelOutlined />}>Xuất Excel</Button>
        </Space>
        
        <Space size={16}>
          <Text style={{ fontSize: 11 }}>
            Chờ xử lý: <Text strong style={{ color: '#faad14' }}>{stats?.pendingCount ?? 0}</Text>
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
              Danh sách đối soát dư nợ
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
            rowClassName={(_, index) => index % 2 === 0 ? '' : 'ant-table-row-alt'}
          />
        </Card>
      </Spin>

      {/* Modal */}
      <Modal
        title={
          selectedRecord?.amount && selectedRecord.amount < 0
            ? '💰 Nạp tiền thanh khoản'
            : '💸 Rút tiền thanh khoản'
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={[
          <Button key="cancel" size="small" onClick={() => setModalVisible(false)}>
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            size="small"
            loading={submitting}
            onClick={handleSubmit}
            danger={selectedRecord?.amount ? selectedRecord.amount < 0 : false}
          >
            Xử lý
          </Button>,
        ]}
        width={400}
      >
        {renderModalContent()}
      </Modal>
    </div>
  );
};

export default DebtReconciliation;
