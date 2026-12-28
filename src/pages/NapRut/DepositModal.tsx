import { useState, useEffect, useRef } from 'react';
import {
  Modal, Steps, Form, InputNumber, Select, Typography,
  Button, Space, Tag, Divider, message, Alert,
} from 'antd';
import {
  BankOutlined, QrcodeOutlined, CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { transactionsApi, type Transaction } from '../../services/api';

const { Text, Title } = Typography;

// Danh sách ngân hàng + thông tin nhận tiền của hệ thống
const BANKS = [
  { code: 'VCB',  name: 'Vietcombank',  stk: '1234567890', holder: 'CONG TY CP CHECKBANK' },
  { code: 'TCB',  name: 'Techcombank',  stk: '9876543210', holder: 'CONG TY CP CHECKBANK' },
  { code: 'MB',   name: 'MB Bank',      stk: '1111222233', holder: 'CONG TY CP CHECKBANK' },
  { code: 'BIDV', name: 'BIDV',         stk: '5555666677', holder: 'CONG TY CP CHECKBANK' },
  { code: 'VTB',  name: 'VietinBank',   stk: '8888999900', holder: 'CONG TY CP CHECKBANK' },
  { code: 'ACB',  name: 'ACB',          stk: '3333444455', holder: 'CONG TY CP CHECKBANK' },
  { code: 'VPB',  name: 'VPBank',       stk: '7777888899', holder: 'CONG TY CP CHECKBANK' },
];

const DENOMINATIONS = [100_000, 200_000, 500_000, 1_000_000, 2_000_000, 5_000_000];

const TIMEOUT_SECONDS = 300; // 5 phút

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

export default function DepositModal({ open, onClose, onSuccess }: Props) {
  const [step, setStep] = useState(0);
  const [form] = Form.useForm();
  const [selectedBank, setSelectedBank] = useState(BANKS[0]);
  const [amount, setAmount] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [tx, setTx] = useState<Transaction | null>(null);
  const [countdown, setCountdown] = useState(TIMEOUT_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Reset khi mở lại
  useEffect(() => {
    if (open) {
      setStep(0);
      setTx(null);
      setCountdown(TIMEOUT_SECONDS);
      form.resetFields();
      setSelectedBank(BANKS[0]);
      setAmount(0);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [open, form]);

  // Countdown khi đang ở step 1 (đã tạo lệnh, chờ chuyển khoản)
  useEffect(() => {
    if (step === 1 && tx) {
      setCountdown(TIMEOUT_SECONDS);
      timerRef.current = setInterval(() => {
        setCountdown(c => {
          if (c <= 1) {
            clearInterval(timerRef.current!);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [step, tx]);

  const countdownColor = countdown > 60 ? '#16a34a' : countdown > 0 ? '#d97706' : '#dc2626';
  const mm = String(Math.floor(countdown / 60)).padStart(2, '0');
  const ss = String(countdown % 60).padStart(2, '0');

  // QR URL (VietQR public API)
  const qrUrl = selectedBank && amount > 0
    ? `https://img.vietqr.io/image/${selectedBank.code}-${selectedBank.stk}-compact2.png?amount=${amount}&addInfo=NAPCK ${tx?.id?.slice(-6).toUpperCase() ?? 'PENDING'}&accountName=${encodeURIComponent(selectedBank.holder)}`
    : null;

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setSubmitting(true);
      const created = await transactionsApi.create({
        type:         'deposit',
        amount:       values.amount,
        bank:         selectedBank.name,
        account_no:   selectedBank.stk,
        account_name: selectedBank.holder,
        note:         `NAP ${selectedBank.code} ${values.amount}`,
      });
      setTx(created);
      setAmount(values.amount);
      setStep(1);
    } catch (err: unknown) {
      if (err instanceof Error) message.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDone = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    onSuccess();
    onClose();
  };

  return (
    <Modal
      title={
        <Space>
          <BankOutlined style={{ color: '#2563eb' }} />
          <span>Nạp tiền vào tài khoản</span>
        </Space>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={520}
      destroyOnClose
    >
      <Steps
        current={step}
        size="small"
        style={{ marginBottom: 24 }}
        items={[
          { title: 'Chọn thông tin' },
          { title: 'Chuyển khoản', icon: step === 1 ? <QrcodeOutlined /> : undefined },
          { title: 'Hoàn thành',   icon: step === 2 ? <CheckCircleOutlined /> : undefined },
        ]}
      />

      {/* ── Step 0: Nhập thông tin ── */}
      {step === 0 && (
        <Form form={form} layout="vertical">
          <Form.Item label="Ngân hàng nhận" name="bank" initialValue="VCB" rules={[{ required: true }]}>
            <Select
              onChange={code => setSelectedBank(BANKS.find(b => b.code === code) ?? BANKS[0])}
              options={BANKS.map(b => ({ value: b.code, label: b.name }))}
              size="large"
            />
          </Form.Item>

          <Form.Item
            label="Số tiền nạp"
            name="amount"
            rules={[
              { required: true, message: 'Vui lòng nhập số tiền' },
              { type: 'number', min: 10_000, message: 'Tối thiểu 10,000 ₫' },
            ]}
          >
            <InputNumber
              style={{ width: '100%' }}
              size="large"
              min={10_000}
              step={100_000}
              formatter={v => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={v => Number(v?.replace(/,/g, '') ?? 0) as unknown as 10000}
              placeholder="0"
              addonAfter="₫"
            />
          </Form.Item>

          {/* Mệnh giá gợi ý */}
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary" style={{ fontSize: 12 }}>Mệnh giá gợi ý:</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
              {DENOMINATIONS.map(d => (
                <Button
                  key={d}
                  size="small"
                  onClick={() => { form.setFieldValue('amount', d); setAmount(d); }}
                  style={{ fontSize: 12 }}
                >
                  {fmt(d)}
                </Button>
              ))}
            </div>
          </div>

          <Alert
            type="info"
            showIcon
            message="Lệnh nạp có hiệu lực 5 phút. Vui lòng chuyển khoản đúng nội dung để hệ thống xác nhận tự động."
            style={{ marginBottom: 20, fontSize: 12 }}
          />

          <Button type="primary" block size="large" loading={submitting} onClick={handleSubmit}>
            Tạo lệnh nạp tiền
          </Button>
        </Form>
      )}

      {/* ── Step 1: Hiển thị QR + thông tin chuyển khoản ── */}
      {step === 1 && tx && (
        <div>
          {/* Countdown */}
          <div style={{
            textAlign: 'center',
            padding: '12px 0',
            marginBottom: 16,
            background: countdown === 0 ? '#fef2f2' : '#f0fdf4',
            borderRadius: 8,
            border: `1px solid ${countdown === 0 ? '#fecaca' : '#bbf7d0'}`,
          }}>
            <ClockCircleOutlined style={{ color: countdownColor, fontSize: 18, marginRight: 8 }} />
            {countdown > 0 ? (
              <Text strong style={{ color: countdownColor, fontSize: 20 }}>
                {mm}:{ss}
              </Text>
            ) : (
              <Text strong style={{ color: '#dc2626' }}>Lệnh đã hết hạn</Text>
            )}
            {countdown > 0 && (
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                Thời gian còn lại để chuyển khoản
              </div>
            )}
          </div>

          {countdown === 0 && (
            <Alert type="error" showIcon message="Lệnh đã timeout. Vui lòng tạo lại lệnh nạp mới." style={{ marginBottom: 16 }} />
          )}

          <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
            {/* QR Code */}
            {qrUrl && countdown > 0 && (
              <div style={{ flexShrink: 0, textAlign: 'center' }}>
                <img src={qrUrl} alt="QR Code" style={{ width: 150, height: 150, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 4 }}>VietQR</div>
              </div>
            )}

            {/* Thông tin chuyển khoản */}
            <div style={{ flex: 1 }}>
              <InfoRow label="Ngân hàng"     value={selectedBank.name} />
              <InfoRow label="Số tài khoản"  value={selectedBank.stk} copyable />
              <InfoRow label="Chủ tài khoản" value={selectedBank.holder} />
              <InfoRow label="Số tiền"       value={fmt(tx.amount)} highlight />
              <InfoRow
                label="Nội dung CK"
                value={`NAPCK ${tx.id.slice(-6).toUpperCase()}`}
                copyable
                highlight
              />
            </div>
          </div>

          <Divider style={{ margin: '16px 0' }} />

          <Alert
            type="warning"
            showIcon
            message="Nhập đúng nội dung chuyển khoản để Admin xác nhận. Sau khi chuyển, lệnh sẽ được Admin duyệt thủ công."
            style={{ fontSize: 12, marginBottom: 16 }}
          />

          <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setStep(0); setTx(null); }}>Tạo lệnh mới</Button>
            <Button type="primary" icon={<CheckCircleOutlined />} onClick={() => setStep(2)}>
              Tôi đã chuyển khoản
            </Button>
          </Space>
        </div>
      )}

      {/* ── Step 2: Xác nhận ── */}
      {step === 2 && (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <CheckCircleOutlined style={{ fontSize: 56, color: '#16a34a', marginBottom: 16 }} />
          <Title level={4} style={{ color: '#16a34a', margin: '0 0 8px' }}>
            Đã ghi nhận lệnh nạp!
          </Title>
          <Text type="secondary" style={{ display: 'block', marginBottom: 20 }}>
            Admin sẽ kiểm tra và duyệt thủ công trong thời gian sớm nhất.
          </Text>
          <Tag color="blue" style={{ fontSize: 12 }}>Mã lệnh: {tx?.id.slice(-8).toUpperCase()}</Tag>
          <Divider />
          <Button type="primary" block onClick={handleDone}>Đóng</Button>
        </div>
      )}
    </Modal>
  );
}

function InfoRow({
  label, value, copyable = false, highlight = false,
}: { label: string; value: string; copyable?: boolean; highlight?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <Text type="secondary" style={{ fontSize: 12 }}>{label}</Text>
      <Space size={6}>
        <Text
          strong={highlight}
          style={{ fontSize: 13, color: highlight ? '#2563eb' : undefined }}
        >
          {value}
        </Text>
        {copyable && (
          <Button
            size="small"
            type="link"
            style={{ padding: 0, fontSize: 11 }}
            onClick={copy}
          >
            {copied ? '✓ Đã copy' : 'Copy'}
          </Button>
        )}
      </Space>
    </div>
  );
}
