import { Router } from 'express';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import * as debtsDb from '../db/debts.js';

const router = Router();

// ══════════════════════════════════════════════════════════════
// DEBT RECORDS API
// - GET: All authenticated users can read
// - POST, PUT, DELETE: Admin only
// ══════════════════════════════════════════════════════════════

// ── GET /api/debts — Lấy danh sách (all users) ───────────────
router.get('/', requireAuth, async (req, res) => {
  try {
    const debts = await debtsDb.getAllDebts();
    res.json({ success: true, data: debts });
  } catch (error) {
    console.error('Error fetching debts:', error);
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/debts/stats — Thống kê ──────────────────────────
router.get('/stats', requireAuth, async (req, res) => {
  try {
    const stats = await debtsDb.getDebtStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error fetching debt stats:', error);
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── GET /api/debts/:id — Chi tiết 1 record ───────────────────
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const debt = await debtsDb.getDebtById(req.params.id);
    if (!debt) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy' });
    }
    res.json({ success: true, data: debt });
  } catch (error) {
    console.error('Error fetching debt:', error);
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── POST /api/debts — Tạo mới (Admin only) ───────────────────
router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { transaction_code, gateway_name, domain, transaction_type, amount, user_id } = req.body;
    
    // Validate
    if (!transaction_code || !gateway_name || !domain || !transaction_type || amount === undefined || !user_id) {
      return res.status(400).json({ success: false, error: 'Thiếu thông tin bắt buộc' });
    }
    
    if (!['deposit', 'withdraw'].includes(transaction_type)) {
      return res.status(400).json({ success: false, error: 'Loại giao dịch không hợp lệ' });
    }
    
    const debt = await debtsDb.createDebt({
      transaction_code,
      gateway_name,
      domain,
      transaction_type,
      amount: Number(amount),
      user_id,
    });
    
    res.status(201).json({ success: true, data: debt });
  } catch (error) {
    console.error('Error creating debt:', error);
    if (error.code === '23505') { // Unique violation
      return res.status(400).json({ success: false, error: 'Mã giao dịch đã tồn tại' });
    }
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── PUT /api/debts/:id/process — Xử lý thanh khoản (Admin) ───
router.put('/:id/process', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { note, withdraw_account, withdraw_bank, account_holder } = req.body;
    
    const debt = await debtsDb.processDebt(
      req.params.id,
      { note, withdraw_account, withdraw_bank, account_holder },
      req.user.id
    );
    
    if (!debt) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy' });
    }
    
    res.json({ success: true, data: debt });
  } catch (error) {
    console.error('Error processing debt:', error);
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

// ── DELETE /api/debts/:id — Xóa (Admin only) ─────────────────
router.delete('/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await debtsDb.deleteDebt(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, error: 'Không tìm thấy' });
    }
    res.json({ success: true, message: 'Đã xóa' });
  } catch (error) {
    console.error('Error deleting debt:', error);
    res.status(500).json({ success: false, error: 'Lỗi server' });
  }
});

export default router;
