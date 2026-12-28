import { Modal, Typography } from 'antd';
import type { Transaction } from '../../services/api';

const { Text } = Typography;

interface Props {
  tx: Transaction | null;
  onClose: () => void;
}

const fmt = (n: number) =>
  new Intl.NumberFormat('vi-VN').format(n);

// Rút gọn họ tên → chữ viết tắt kiểu ngân hàng: NGUYEN VAN A → N.V.A
function maskName(name: string): string {
  const parts = name.trim().toUpperCase().split(/\s+/);
  if (parts.length <= 1) return name.toUpperCase();
  return parts[0] + ' ' + parts.slice(1, -1).map(p => p[0] + '.').join('') + parts[parts.length - 1];
}

// Tạo mã giao dịch VCB-style: FT + 11 ký tự số/chữ
function genVcbTxRef(id: string): string {
  const seed = id.replace(/-/g, '').toUpperCase().slice(0, 11);
  return 'FT' + seed;
}

export default function VCBBillModal({ tx, onClose }: Props) {
  if (!tx) return null;

  const approvedAt = tx.approved_at
    ? new Date(tx.approved_at)
    : new Date(tx.created_at);

  const dateStr = approvedAt.toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
  const timeStr = approvedAt.toLocaleTimeString('vi-VN', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

  const txRef = genVcbTxRef(tx.id);

  // STK hệ thống (phía gửi đi, giả định)
  const SYSTEM_ACCOUNT = '0071001234567';
  const SYSTEM_NAME    = 'CONG TY CP CHECKBANK';
  const SYSTEM_BANK    = 'Vietcombank';

  return (
    <Modal
      open={!!tx}
      onCancel={onClose}
      footer={null}
      width={400}
      centered
      styles={{ body: { padding: 0 } }}
      style={{ borderRadius: 16, overflow: 'hidden' }}
    >
      {/* ── Phone Frame ── */}
      <div style={{
        background: '#f4f4f4',
        borderRadius: 16,
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        userSelect: 'none',
      }}>

        {/* ── Status Bar ── */}
        <div style={{
          background: '#005A2B',
          color: '#fff',
          padding: '10px 20px 6px',
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: 12,
          fontWeight: 600,
        }}>
          <span>{timeStr}</span>
          <span>◼◼◼ WiFi 🔋</span>
        </div>

        {/* ── Header VCB ── */}
        <div style={{
          background: 'linear-gradient(180deg, #005A2B 0%, #007B40 100%)',
          padding: '14px 20px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          {/* VCB Logo chữ */}
          <div style={{
            background: '#fff',
            borderRadius: 8,
            padding: '4px 10px',
            fontWeight: 900,
            fontSize: 18,
            color: '#005A2B',
            letterSpacing: 1,
          }}>
            VCB
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>VCB Digibank</div>
            <div style={{ color: '#a7f3c8', fontSize: 11 }}>Ngân hàng số Vietcombank</div>
          </div>
        </div>

        {/* ── Thành công ── */}
        <div style={{
          background: '#fff',
          margin: '-16px 16px 0',
          borderRadius: 14,
          padding: '24px 20px 20px',
          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        }}>
          {/* Check icon */}
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: '#dcfce7',
              marginBottom: 10,
            }}>
              <span style={{ fontSize: 32 }}>✓</span>
            </div>
            <div style={{ fontWeight: 700, fontSize: 15, color: '#16a34a' }}>
              Giao dịch thành công
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
              {dateStr} • {timeStr}
            </div>
          </div>

          {/* Số tiền */}
          <div style={{
            textAlign: 'center',
            padding: '14px 0',
            borderTop: '1px dashed #e2e8f0',
            borderBottom: '1px dashed #e2e8f0',
            marginBottom: 16,
          }}>
            <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 4 }}>Số tiền chuyển</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#0f172a', letterSpacing: -1 }}>
              {fmt(tx.amount)}
              <span style={{ fontSize: 16, fontWeight: 600, marginLeft: 4, color: '#475569' }}>₫</span>
            </div>
          </div>

          {/* Chi tiết giao dịch */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <BillRow label="Từ tài khoản"    value={SYSTEM_ACCOUNT} />
            <BillRow label="Chủ tài khoản"   value={SYSTEM_NAME} small />
            <BillRow label="Ngân hàng"        value={SYSTEM_BANK} />
            <Divider />
            <BillRow label="Đến tài khoản"   value={tx.account_no} />
            <BillRow label="Người nhận"       value={maskName(tx.account_name)} small />
            <BillRow label="Ngân hàng nhận"   value={tx.bank} />
            <Divider />
            <BillRow
              label="Nội dung"
              value={tx.note || `RUTTIEN ${tx.id.slice(-6).toUpperCase()}`}
              small
            />
            <BillRow label="Mã giao dịch" value={txRef} mono />
            <BillRow label="Số tham chiếu" value={tx.id.slice(-12).toUpperCase()} mono />
          </div>
        </div>

        {/* ── Footer ── */}
        <div style={{
          padding: '14px 20px 20px',
          textAlign: 'center',
        }}>
          <div style={{ fontSize: 11, color: '#94a3b8' }}>
            Hotline: <span style={{ color: '#005A2B', fontWeight: 600 }}>1800 545 413</span>
            {'  '}|{'  '}
            <span style={{ color: '#005A2B', fontWeight: 600 }}>vietcombank.com.vn</span>
          </div>
          <div style={{ fontSize: 10, color: '#cbd5e1', marginTop: 4 }}>
            © 2024 Vietcombank. All rights reserved.
          </div>
        </div>

      </div>
    </Modal>
  );
}

// ── Sub-components ──────────────────────────────────────────────
function BillRow({
  label, value, small = false, mono = false,
}: { label: string; value: string; small?: boolean; mono?: boolean }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
      <Text style={{ fontSize: 12, color: '#94a3b8', flexShrink: 0 }}>{label}</Text>
      <Text style={{
        fontSize: small ? 11 : 13,
        fontWeight: 600,
        color: '#1e293b',
        textAlign: 'right',
        fontFamily: mono ? 'monospace' : undefined,
        wordBreak: 'break-all',
      }}>
        {value}
      </Text>
    </div>
  );
}

function Divider() {
  return <div style={{ borderTop: '1px solid #f1f5f9', margin: '2px 0' }} />;
}
