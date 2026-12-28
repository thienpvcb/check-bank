import { Modal } from 'antd';
import type { Transaction } from '../../services/api';

interface Props {
  tx: Transaction | null;
  onClose: () => void;
}

const fmtAmount = (n: number) =>
  new Intl.NumberFormat('vi-VN').format(n);

function genTxCode(id: string): string {
  // 10 chữ số, lấy từ uuid seed
  return id.replace(/-/g, '').replace(/[a-f]/gi, d => String(d.charCodeAt(0) - 87)).slice(0, 10);
}

function getDayOfWeek(date: Date): string {
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  return days[date.getDay()];
}

export default function VCBBillModal({ tx, onClose }: Props) {
  if (!tx) return null;

  const approvedAt = tx.approved_at ? new Date(tx.approved_at) : new Date(tx.created_at);

  const timeStr = approvedAt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const dayOfWeek = getDayOfWeek(approvedAt);
  const dateStr = approvedAt.toLocaleDateString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  });

  const txCode = genTxCode(tx.id);

  const rows = [
    { label: 'Tài khoản nhận',   value: tx.account_no,   bold: true },
    { label: 'Tên người nhận',   value: tx.account_name.toUpperCase(), bold: true },
    { label: 'Ngân hàng nhận',   value: tx.bank,          bold: false, isBankRow: true },
    { label: 'Nội dung',         value: tx.note || `CHECKBANK RUTTIEN ${tx.id.slice(-6).toUpperCase()}`, bold: true },
    { label: 'Phí chuyển tiền',  value: 'Miễn phí',       bold: true },
    { label: 'Hình thức chuyển', value: 'Chuyển tiền nhanh', bold: true, isNapas: true },
    { label: 'Mã giao dịch',     value: txCode,           bold: true },
  ];

  return (
    <Modal
      open={!!tx}
      onCancel={onClose}
      footer={null}
      width={390}
      centered
      styles={{
        content: { padding: 0, borderRadius: 24, overflow: 'hidden' },
        body:    { padding: 0 },
      }}
    >
      {/* ── Phone wrapper ── */}
      <div style={{
        background: '#fff',
        borderRadius: 24,
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif',
      }}>

        {/* ── Status bar ── */}
        <div style={{
          background: '#fff',
          padding: '14px 20px 6px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 14,
          fontWeight: 600,
        }}>
          <span style={{ color: '#000' }}>{timeStr}</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#000' }}>
            <span style={{ fontSize: 12 }}>▲▲▲</span>
            <span style={{ fontSize: 11 }}>LTE</span>
            <span style={{
              background: '#4ade80', color: '#000',
              borderRadius: 4, padding: '1px 5px',
              fontSize: 11, fontWeight: 700,
            }}>23+</span>
          </div>
        </div>

        {/* ── Header: VCB Digibank ── */}
        <div style={{
          padding: '10px 20px 0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          {/* Logo VCB Digibank */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <span style={{
              fontWeight: 900, fontSize: 22,
              color: '#007B40',
              letterSpacing: -0.5,
            }}>VCB</span>
            <span style={{
              fontWeight: 400, fontSize: 16,
              color: '#007B40',
              marginLeft: 2,
            }}>Digibank</span>
          </div>
          {/* Home icon */}
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            border: '1px solid #e5e7eb',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 15, color: '#6b7280',
          }}>⌂</div>
        </div>

        {/* ── Success block ── */}
        <div style={{
          textAlign: 'center',
          padding: '20px 20px 10px',
          background: '#fff',
          position: 'relative',
        }}>
          {/* Watermark circles (subtle) */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
            overflow: 'hidden', pointerEvents: 'none',
          }}>
            {[
              { w: 180, h: 180, top: -60, left: -60, op: 0.04 },
              { w: 220, h: 220, top: -80, right: -80, op: 0.04 },
            ].map((c, i) => (
              <div key={i} style={{
                position: 'absolute',
                width: c.w, height: c.h,
                borderRadius: '50%',
                border: '40px solid #007B40',
                opacity: c.op,
                top: c.top,
                left: (c as { left?: number }).left,
                right: (c as { right?: number }).right,
              }} />
            ))}
          </div>

          {/* Green checkmark circle */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: '#007B40',
            marginBottom: 10,
          }}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
              <path d="M5 12l5 5L19 7" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>

          <div style={{ fontWeight: 700, fontSize: 17, color: '#111', marginBottom: 6 }}>
            Giao dịch thành công!
          </div>

          {/* Amount */}
          <div style={{ marginBottom: 4 }}>
            <span style={{ fontWeight: 700, fontSize: 36, color: '#111', letterSpacing: -1 }}>
              {fmtAmount(tx.amount)}
            </span>
            <span style={{ fontSize: 14, color: '#6b7280', marginLeft: 4, fontWeight: 500 }}>VND</span>
          </div>

          {/* Date */}
          <div style={{ fontSize: 12, color: '#9ca3af' }}>
            {timeStr} {dayOfWeek} {dateStr}
          </div>
        </div>

        {/* ── Divider ── */}
        <div style={{ height: 1, background: '#f3f4f6', margin: '8px 0' }} />

        {/* ── Info rows ── */}
        <div style={{ padding: '0 20px 8px' }}>
          {rows.map((row, i) => (
            <div key={i} style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              padding: '12px 0',
              borderBottom: i < rows.length - 1 ? '1px solid #f3f4f6' : 'none',
              gap: 16,
            }}>
              <span style={{ fontSize: 14, color: '#6b7280', flexShrink: 0 }}>
                {row.label}
              </span>
              <div style={{ textAlign: 'right' }}>
                {row.isBankRow ? (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
                      {/* Bank color dot */}
                      <div style={{
                        width: 16, height: 16, borderRadius: '50%',
                        background: '#d32f2f',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 8, color: '#fff', fontWeight: 700,
                      }}>
                        {row.value.slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 600, color: '#111' }}>{row.value}</span>
                    </div>
                  </div>
                ) : row.isNapas ? (
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: '#111' }}>{row.value}</div>
                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      <span style={{ color: '#1565C0', fontWeight: 800, fontSize: 11 }}>napas </span>
                      <span style={{ color: '#e53935', fontWeight: 800, fontSize: 11 }}>247</span>
                    </div>
                  </div>
                ) : (
                  <span style={{
                    fontSize: 14,
                    fontWeight: row.bold ? 700 : 400,
                    color: '#111',
                    wordBreak: 'break-word',
                    maxWidth: 180,
                    display: 'inline-block',
                    textAlign: 'right',
                  }}>
                    {row.value}
                  </span>
                )}
              </div>
            </div>
          ))}

          {/* Lưu mẫu row */}
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '12px 0',
          }}>
            <span style={{ fontSize: 14, color: '#6b7280' }}>Lưu mẫu chuyển tiền</span>
            {/* Toggle off */}
            <div style={{
              width: 44, height: 24, borderRadius: 12,
              background: '#e5e7eb',
              position: 'relative',
              cursor: 'default',
            }}>
              <div style={{
                position: 'absolute',
                width: 20, height: 20,
                borderRadius: '50%',
                background: '#fff',
                top: 2, left: 2,
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </div>
          </div>
        </div>

        {/* ── Bottom icons ── */}
        <div style={{
          borderTop: '1px solid #f3f4f6',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-around',
          alignItems: 'center',
        }}>
          {[
            { icon: '↗', label: 'Chuyển tiền' },
            { icon: '📋', label: 'Chi tiết' },
            { icon: '💰', label: 'Nạp tiền', badge: true },
          ].map((item, i) => (
            <div key={i} style={{ textAlign: 'center', position: 'relative' }}>
              {item.badge && (
                <div style={{
                  position: 'absolute', top: -4, right: -4,
                  background: '#ef4444', color: '#fff',
                  borderRadius: 8, fontSize: 9, padding: '0 4px',
                  fontWeight: 700,
                }}>Mới</div>
              )}
              <div style={{
                width: 42, height: 42, borderRadius: '50%',
                background: '#f3f4f6',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, marginBottom: 4,
              }}>{item.icon}</div>
              <div style={{ fontSize: 10, color: '#9ca3af' }}>{item.label}</div>
            </div>
          ))}
        </div>

        {/* ── CTA Button ── */}
        <div style={{ padding: '0 20px 24px' }}>
          <div
            onClick={onClose}
            style={{
              background: '#007B40',
              color: '#fff',
              borderRadius: 12,
              padding: '16px',
              textAlign: 'center',
              fontWeight: 700,
              fontSize: 16,
              cursor: 'pointer',
            }}
          >
            Thực hiện giao dịch mới
          </div>
        </div>

        {/* ── Home indicator ── */}
        <div style={{
          padding: '0 0 12px',
          display: 'flex', justifyContent: 'center',
        }}>
          <div style={{
            width: 120, height: 4,
            borderRadius: 2, background: '#d1d5db',
          }} />
        </div>

      </div>
    </Modal>
  );
}
