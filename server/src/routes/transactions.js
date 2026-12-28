import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import * as txDb from '../db/transactions.js';

const router = Router();

// ══════════════════════════════════════════════════════════════
// TRANSACTIONS API — Nạp / Rút tiền
//
// POST   /api/transactions              — User/Admin tạo lệnh
// POST   /api/transactions/admin        — Admin tạo thay cho user
// GET    /api/transactions              — Admin: lấy tất cả
// GET    /api/transactions/my           — User: lấy của mình
// GET    /api/transactions/stats        — Thống kê
// GET    /api/transactions/:id          — Chi tiết
// PUT    /api/transactions/:id/approve  — Admin duyệt
// PUT    /api/transactions/:id/reject   — Admin từ chối
// ══════════════════════════════════════════════════════════════

// ── POST /api/transactions — User/Admin tạo lệnh nạp/rút ─────
router.post('/', requireAuth, async (req, res) => {
  try {
    const { type, amount, bank, account_no, account_name, note } = req.body;

    if (!type || !amount || !bank || !account_no || !account_name) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
    }
    if (!['deposit', 'withdraw'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Loại giao dịch không hợp lệ' });
    }
    if (Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Số tiền phải lớn hơn 0' });
    }

    const tx = await txDb.createTransaction({
      type,
      amount: Number(amount),
      bank,
      account_no,
      account_name,
      user_id:       req.user.id,
      user_full_name: req.user.fullName ?? req.user.full_name,
      note: note ?? '',
    });

    res.status(201).json({ success: true, data: tx });
  } catch (err) {
    console.error('[TX create]', err);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// ── POST /api/transactions/admin — Admin tạo thay cho user ───
router.post('/admin', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { type, amount, bank, account_no, account_name, note,
            user_id, user_full_name } = req.body;

    if (!type || !amount || !bank || !account_no || !account_name || !user_id || !user_full_name) {
      return res.status(400).json({ success: false, message: 'Thiếu thông tin bắt buộc' });
    }
    if (!['deposit', 'withdraw'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Loại giao dịch không hợp lệ' });
    }

    const tx = await txDb.createTransactionForUser({
      type,
      amount: Number(amount),
      bank,
      account_no,
      account_name,
      user_id,
      user_full_name,
      note: note ?? '',
      admin_id: req.user.id,
    });

    res.status(201).json({ success: true, data: tx });
  } catch (err) {
    console.error('[TX admin create]', err);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// ── GET /api/transactions — Admin lấy tất cả ─────────────────
router.get('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { type, status } = req.query;
    const rows = await txDb.getAllTransactions({
      type:   type   || undefined,
      status: status || undefined,
    });
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('[TX getAll]', err);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// ── GET /api/transactions/my — User lấy lệnh của mình ────────
router.get('/my', requireAuth, async (req, res) => {
  try {
    const { type, status } = req.query;
    const rows = await txDb.getTransactionsByUser(req.user.id, {
      type:   type   || undefined,
      status: status || undefined,
    });
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('[TX getMy]', err);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// ── GET /api/transactions/stats ───────────────────────────────
router.get('/stats', requireAuth, async (req, res) => {
  try {
    // Admin thấy tổng toàn hệ thống, User thấy của mình
    const userId = req.user.role === 'admin' ? null : req.user.id;
    const stats  = await txDb.getTransactionStats(userId);
    res.json({ success: true, data: stats });
  } catch (err) {
    console.error('[TX stats]', err);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// ── GET /api/transactions/:id — Chi tiết 1 lệnh ──────────────
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const tx = await txDb.getTransactionById(req.params.id);
    if (!tx) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch' });
    }
    // User chỉ được xem của mình
    if (req.user.role !== 'admin' && tx.user_id !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Không có quyền truy cập' });
    }
    res.json({ success: true, data: tx });
  } catch (err) {
    console.error('[TX getById]', err);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
});

// ── PUT /api/transactions/:id/approve — Admin duyệt ──────────
router.put('/:id/approve', requireAuth, requireAdmin, async (req, res) => {
  try {
    const tx = await txDb.approveTransaction(req.params.id, req.user.id);
    if (!tx) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch' });
    }
    res.json({ success: true, data: tx });
  } catch (err) {
    console.error('[TX approve]', err);
    // Trả lỗi rõ ràng (timeout, wrong status...)
    res.status(400).json({ success: false, message: err.message ?? 'Lỗi server' });
  }
});

// ── PUT /api/transactions/:id/reject — Admin từ chối ─────────
router.put('/:id/reject', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { reason } = req.body;
    const tx = await txDb.rejectTransaction(req.params.id, req.user.id, reason ?? '');
    if (!tx) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy giao dịch' });
    }
    res.json({ success: true, data: tx });
  } catch (err) {
    console.error('[TX reject]', err);
    res.status(400).json({ success: false, message: err.message ?? 'Lỗi server' });
  }
});

export default router;
