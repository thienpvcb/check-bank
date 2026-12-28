import { useState } from 'react';
import {
  Modal, Form, InputNumber, Select, Input,
  Button, Space, Typography, Alert, Steps, Tag, Divider, message,
} from 'antd';
import { BankOutlined, CheckCircleOutlined, WalletOutlined } from '@ant-design/icons';
import { transactionsApi, type Transaction } from '../../services/api';

const { Text, Title } = Typography;

const BANKS = [
  'Vietcombank', 'Techcombank', 'MB Bank', 'BIDV',
  'VietinBank', 'ACB', 'VPBank', 'TPBank', 'Sacombank', 'HDBank',
];

const DENOMINATIONS = [100_000, 200_000, 500_000, 1_000_000, 2_000_000, 5_000_000];

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  available: number; // Số dư khả dụng (đã trừ pending withdraw)
}

export default function WithdrawModal({ open, onClose, onSuccess, available }: Props) {
  const [step, setStep] = useState(0);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [tx, setTx] = useState<Transaction | null>(null);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const created = await transactionsApi.create({
        type:         'withdraw',
        amount:       values.amount,
        bank:         values.bank,
        account_no:   values.account_no,
        account_name: values.account_name,
        note:         values.note ?? '',
      });
      setTx(created);
      setStep(1);
    } catch (err: unknown) {
      if (err instanceof Error) message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    setStep(0);
    setTx(null);
    onClose();
  };

  return (
    <Modal
      title={
        <Space>
          <BankOutlined style={{ color: '#d97706' }} />
          <span>Rút tiền về tài khoản ngân hàng</span>
        </Space>
      }
      open={open}
      onCancel={handleClose}
      footer={null}
      width={480}
      destroyOnClose
    >
      <Steps
        current={step}
        size="small"
        style={{ marginBottom: 24 }}
        items={[
          { title: 'Thông tin rút' },
          { title: 'Chờ duyệt' },
        ]}
      />

      {/* ── Step 0: Nhập thông tin ── */}
      {step === 0 && (
        <Form form={form} layout="vertical">
          <Form.Item
            label="Ngân hàng thụ hưởng"
            name="bank"
            rules={[{ required: true, message: 'Vui lòng chọn ngân hàng' }]}
          >
            <Select
              showSearch
              size="large"
              placeholder="Chọn ngân hàng"
              options={BANKS.map(b => ({ value: b, label: b }))}
            />
          </Form.Item>

          <Form.Item
            label="Số tài khoản"
            name="account_no"
            rules={[
              { required: true, message: 'Vui lòng nhập STK' },
              { pattern: /^\d{8,20}$/, message: 'STK phải là 8–20 chữ số' },
            ]}
          >
            <Input size="large" placeholder="Nhập số tài khoản" maxLength={20} />
          </Form.Item>

          <Form.Item
            label="Tên chủ tài khoản"
            name="account_name"
            rules={[{ required: true, message: 'Vui lòng nhập tên chủ TK' }]}
          >
            <Input size="large" placeholder="NGUYEN VAN A" style={{ textTransform: 'uppercase' }} />
          </Form.Item>

          <Form.Item
            label="Số tiền rút"
            name="amount"
            rules={[
              { required: true, message: 'Vui lòng nhập số tiền' },
              { type: 'number', min: 50_000, message: 'Tối thiểu 50,000 ₫' },
              { 
                validator: (_, value) => {
                  if (value && value > available) {
                    return Promise.reject(`Số dư khả dụng không đủ. Hiện có: ${fmt(available)}`);
                  }
                  return Promise.resolve();
                }
              },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              size="large"
              min={50_000}
              max={available}
              step={100_000}
              formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={v => Number(v?.replace(/,/g, '') ?? 0) as unknown as 50000}
              placeholder="0"
              addonAfter="₫"
            />
          </Form.Item>

          {/* Số dư khả dụng */}
          <div style={{ 
            background: '#eff6ff', 
            border: '1px solid #bfdbfe', 
            borderRadius: 8, 
            padding: '10px 14px',
            marginBottom: 16,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <Space>
              <WalletOutlined style={{ color: '#2563eb' }} />
              <Text type="secondary">Số dư khả dụng:</Text>
            </Space>
            <Text strong style={{ color: '#2563eb', fontSize: 15 }}>{fmt(available)}</Text>
          </div>

          {/* Mệnh giá gợi ý */}
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>Mệnh giá gợi ý:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {DENOMINATIONS.map(d => (
                <Button
                  key={d}
                  size="small"
                  onClick={() => form.setFieldValue('amount', d)}
                  style={{ fontSize: 12 }}
                >
                  {fmt(d)}
                </Button>
              ))}
            </div>
          </div>

          <Form.Item label="Ghi chú" name="note">
            <Input placeholder="Ghi chú thêm (tùy chọn)" />
          </Form.Item>

          <Alert
            type="warning"
            showIcon
            message="Lệnh rút có hiệu lực 5 phút và cần Admin duyệt thủ công. Vui lòng kiểm tra kỹ thông tin tài khoản."
            style={{ marginBottom: 20, fontSize: 12 }}
          />

          <Button
            type="primary"
            block
            size="large"
            loading={submitting}
            onClick={handleSubmit}
            style={{ background: '#d97706', borderColor: '#d97706' }}
          >
            Gửi yêu cầu rút tiền
          </Button>
        </Form>
      )}

      {/* ── Step 1: Xác nhận đã tạo lệnh ── */}
      {step === 1 && tx && (
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <CheckCircleOutlined style={{ fontSize: 52, color: '#d97706', marginBottom: 12 }} />
          <Title level={4} style={{ color: '#d97706', margin: '0 0 8px' }}>
            Yêu cầu rút đã được ghi nhận!
          </Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 16 }}>
            Admin sẽ kiểm tra và chuyển khoản thủ công trong thời gian sớm nhất.
          </Text>

          <div style={{
            background: '#fffbeb',
            border: '1px solid #fde68a',
            borderRadius: 8,
            padding: 16,
            textAlign: 'left',
            marginBottom: 16,
          }}>
            <InfoRow label="Ngân hàng"  value={tx.bank} />
            <InfoRow label="STK"        value={tx.account_no} />
            <InfoRow label="Chủ TK"     value={tx.account_name} />
            <InfoRow label="Số tiền"    value={fmt(tx.amount)} highlight />
          </div>

          <Tag color="orange" style={{ fontSize: 12 }}>
            Mã lệnh: {tx.id.slice(-8).toUpperCase()}
          </Tag>
          <Divider />
          <Button
            type="primary"
            block
            onClick={() => { onSuccess(); handleClose(); }}
            style={{ background: '#d97706', borderColor: '#d97706' }}
          >
            Đóng
          </Button>
        </div>
      )}
    </Modal>
  );
}

function InfoRow({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
      <Text type="secondary" style={{ fontSize: 12 }}>{label}</Text>
      <Text strong={highlight} style={{ fontSize: 13, color: highlight ? '#d97706' : undefined }}>{value}</Text>
    </div>
  );
}
