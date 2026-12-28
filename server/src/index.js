import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import debtsRoutes from './routes/debts.js';
import transactionsRoutes from './routes/transactions.js';

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: (origin, cb) => {
    const allowed = [
      process.env.FRONTEND_URL,
      'http://localhost:5173',
      'http://localhost:4173',
      /\.pages\.dev$/,
    ];
    if (!origin) return cb(null, true);
    const ok = allowed.some((a) =>
      typeof a === 'string' ? a === origin : a.test(origin)
    );
    cb(ok ? null : new Error('CORS blocked'), ok);
  },
  credentials: true,
}));
app.use(express.json());

// Request logger (dev only)
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString().slice(11, 23)}] ${req.method} ${req.path}`);
    next();
  });
}

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',         authRoutes);
app.use('/api/debts',        debtsRoutes);
app.use('/api/transactions', transactionsRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), env: process.env.NODE_ENV });
});

// Keep-alive ping endpoint
app.get('/ping', (_req, res) => {
  res.json({ pong: true, time: new Date().toISOString() });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint không tồn tại' });
});

// Global error handler
app.use((err, _req, res, _next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ success: false, message: 'Lỗi máy chủ nội bộ' });
});

// ── Start ────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('  ✅  CheckBank API đang chạy');
  console.log(`  🌐  http://localhost:${PORT}`);
  console.log(`  🩺  http://localhost:${PORT}/health`);
  console.log('');
  console.log('  Endpoints:');
  console.log('  POST /api/auth/login');
  console.log('  GET  /api/auth/me');
  console.log('  POST /api/auth/logout');
  console.log('');
  console.log('  GET  /api/debts');
  console.log('  POST /api/debts (admin)');
  console.log('  PUT  /api/debts/:id/process (admin)');
  console.log('');
  console.log('  POST /api/transactions            — tạo lệnh nạp/rút');
  console.log('  POST /api/transactions/admin      — admin tạo cho user');
  console.log('  GET  /api/transactions            — admin: tất cả');
  console.log('  GET  /api/transactions/my         — user: của mình');
  console.log('  GET  /api/transactions/stats      — thống kê');
  console.log('  PUT  /api/transactions/:id/approve — duyệt');
  console.log('  PUT  /api/transactions/:id/reject  — từ chối');
  console.log('');
});
