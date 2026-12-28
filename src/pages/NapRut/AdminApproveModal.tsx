import { useState } from 'react';
import {
  Modal, Form, Input, Button, Space, Typography,
  Tag, Divider, Alert, message,
} from 'antd';
import {
  CheckCircleOutlined, CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { transactionsApi, type Transaction } from '../../services/api';

const { Text } = Typography;

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);

const STATUS_MAP = {
  pending:  { label: 'Chờ duyệt',   color: 'processing' },
  approved: { label: 'Đã duyệt',    color: 'success' },
  rejected: { label: 'Đã từ chối',  color: 'error' },
  timeout:  { label: 'Hết hạn',     color: 'default' },
} as const;

interface Props {
  tx: Transaction;
  onClose: () => void;
  onDone: () => void;
}

export default function AdminApproveModal({ tx, onClose, onDone }: Props) {
  const [rejectForm] = Form.useForm();
  const [mode, setMode] = useState<'view' | 'reject'>('view');
  const [loading, setLoading] = useState(false);

  const isTimeout  = tx.status === 'timeout';
  const isPending  = tx.status === 'pending';

  const handleApprove = async () => {
    try {
      setLoading(true);
      await transactionsApi.approve(tx.id);
      message.success('Đã duyệt lệnh thành công');
      onDone();
    } catch (err: unknown) {
      message.error(err instanceof Error ? err.message : 'Lỗi server');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    try {
      const { reason } = await rejectForm.validateFields();
      setLoading(true);
      await transactionsApi.reject(tx.id, reason);
      message.success('Đã từ chối lệnh');
      onDone();
    } catch (err: unknown) {
      if (err instanceof Error) message.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <Space>
          {tx.type === 'deposit'
            ? <CheckCircleOutlined style={{ color: '#2563eb' }} />
            : <ClockCircleOutlined style={{ color: '#d97706' }} />}
          <span>
            {tx.type === 'deposit' ? 'Duyệt lệnh nạp tiền' : 'Duyệt lệnh rút tiền'}
          </span>
        </Space>
      }
      open
      onCancel={onClose}
      footer={null}
      width={460}
    >
      {/* Thông tin giao dịch */}
      <div style={{
        background: '#f8fafc', borderRadius: 8,
        border: '1px solid #e2e8f0', padding: 16, marginBottom: 16,
      }}>
        <Row label="Mã lệnh"       value={tx.id.slice(-8).toUpperCase()} mono />
        <Row label="Loại"          value={tx.type === 'deposit' ? '⬆ Nạp tiền' : '⬇ Rút tiền'} />
        <Row label="Người dùng"    value={tx.user_full_name} />
        <Row label="Số tiền"       value={fmt(tx.amount)} highlight />
        <Row label="Ngân hàng"     value={tx.bank} />
        <Row label="STK"           value={tx.account_no} />
        <Row label="Chủ TK"        value={tx.account_name} />
        {tx.note && <Row label="Ghi chú" value={tx.note} />}
        <Divider style={{ margin: '8px 0' }} />
        <Row label="Tạo lúc"       value={new Date(tx.created_at).toLocaleString('vi-VN')} />
        <Row label="Hết hạn lúc"   value={new Date(tx.expired_at).toLocaleString('vi-VN')} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text type="secondary" style={{ fontSize: 12 }}>Trạng thái</Text>
          <Tag color={STATUS_MAP[tx.status].color}>{STATUS_MAP[tx.status].label}</Tag>
        </div>
      </div>

      {/* Lệnh đã xử lý xong */}
      {!isPending && (
        <Alert
          type={tx.status === 'approved' ? 'success' : tx.status === 'timeout' ? 'warning' : 'error'}
          showIcon
          message={
            tx.status === 'approved' ? `Đã duyệt bởi ${tx.approved_by ?? 'Admin'}` :
            tx.status === 'timeout'  ? 'Lệnh đã hết thời gian xử lý' :
            `Đã từ chối: ${tx.rejected_reason ?? '—'}`
          }
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Form từ chối */}
      {mode === 'reject' && isPending && (
        <Form form={rejectForm} layout="vertical" style={{ marginBottom: 12 }}>
          <Form.Item
            label="Lý do từ chối"
            name="reason"
            rules={[{ required: true, message: 'Vui lòng nhập lý do' }]}
          >
            <Input.TextArea rows={2} placeholder="Nhập lý do từ chối..." />
          </Form.Item>
        </Form>
      )}

      {/* Actions */}
      {isPending && !isTimeout && (
        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={onClose}>Đóng</Button>
          {mode === 'view' ? (
            <>
              <Button
                danger
                icon={<CloseCircleOutlined />}
                onClick={() => setMode('reject')}
              >
                Từ chối
              </Button>
              <Button
                type="primary"
                icon={<CheckCircleOutlined />}
                loading={loading}
                onClick={handleApprove}
              >
                Duyệt lệnh
              </Button>
            </>
          ) : (
            <>
              <Button onClick={() => { setMode('view'); rejectForm.resetFields(); }}>
                Huỷ
              </Button>
              <Button danger loading={loading} onClick={handleReject}>
                Xác nhận từ chối
              </Button>
            </>
          )}
        </Space>
      )}

      {(!isPending || isTimeout) && (
        <Button block onClick={onClose}>Đóng</Button>
      )}
    </Modal>
  );
}

function Row({ label, value, highlight = false, mono = false }: {
  label: string; value: string; highlight?: boolean; mono?: boolean;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
      <Text type="secondary" style={{ fontSize: 12 }}>{label}</Text>
      <Text
        strong={highlight}
        style={{
          fontSize: 13,
          color: highlight ? '#2563eb' : undefined,
          fontFamily: mono ? 'monospace' : undefined,
        }}
      >
        {value}
      </Text>
    </div>
  );
}
