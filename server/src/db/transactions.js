import { sql, supabase, isDbReady } from './index.js';

// ── Auto-timeout helper ──────────────────────────────────────
// Gọi trước mỗi query để mark các lệnh pending đã quá 5 phút
async function runAutoTimeout() {
  if (!isDbReady()) return;
  await sql`
    update transactions
    set    status = 'timeout'
    where  status = 'pending'
      and  expired_at < now()
  `;
}

// ── Lấy tất cả giao dịch (Admin) ────────────────────────────
export async function getAllTransactions({ type, status } = {}) {
  await runAutoTimeout();

  const rows = await sql`
    select * from transactions
    where 1=1
    ${type   ? sql`and type = ${type}`     : sql``}
    ${status ? sql`and status = ${status}` : sql``}
    order by created_at desc
  `;
  return rows;
}

// ── Lấy giao dịch theo user ──────────────────────────────────
export async function getTransactionsByUser(userId, { type, status } = {}) {
  await runAutoTimeout();

  const rows = await sql`
    select * from transactions
    where  user_id = ${userId}
    ${type   ? sql`and type = ${type}`     : sql``}
    ${status ? sql`and status = ${status}` : sql``}
    order by created_at desc
  `;
  return rows;
}

// ── Lấy 1 giao dịch theo id ──────────────────────────────────
export async function getTransactionById(id) {
  const [row] = await sql`
    select * from transactions where id = ${id} limit 1
  `;
  return row ?? null;
}

// ── Tạo lệnh nạp/rút mới ─────────────────────────────────────
export async function createTransaction({
  type, amount, bank, account_no, account_name,
  user_id, user_full_name, note = '',
}) {
  const [row] = await sql`
    insert into transactions (
      type, amount, bank, account_no, account_name,
      user_id, user_full_name, note,
      status, created_at, expired_at
    ) values (
      ${type}, ${amount}, ${bank}, ${account_no}, ${account_name},
      ${user_id}, ${user_full_name}, ${note},
      'pending', now(), now() + interval '5 minutes'
    )
    returning *
  `;
  return row;
}

// ── Admin duyệt lệnh ─────────────────────────────────────────
export async function approveTransaction(id, adminId) {
  // Kiểm tra không duyệt lệnh đã hết timeout
  const tx = await getTransactionById(id);
  if (!tx) return null;
  if (tx.status === 'timeout') {
    throw new Error('Lệnh đã hết thời gian xử lý (timeout)');
  }
  if (tx.status !== 'pending') {
    throw new Error(`Lệnh đang ở trạng thái "${tx.status}", không thể duyệt`);
  }

  const [row] = await sql`
    update transactions
    set    status      = 'approved',
           approved_by = ${adminId},
           approved_at = now()
    where  id = ${id}
      and  status = 'pending'
      and  expired_at > now()
    returning *
  `;
  if (!row) throw new Error('Lệnh đã timeout hoặc không còn ở trạng thái pending');
  return row;
}

// ── Admin từ chối lệnh ───────────────────────────────────────
export async function rejectTransaction(id, adminId, reason) {
  const tx = await getTransactionById(id);
  if (!tx) return null;
  if (tx.status !== 'pending') {
    throw new Error(`Lệnh đang ở trạng thái "${tx.status}", không thể từ chối`);
  }

  const [row] = await sql`
    update transactions
    set    status          = 'rejected',
           approved_by     = ${adminId},
           approved_at     = now(),
           rejected_reason = ${reason ?? ''}
    where  id = ${id}
      and  status = 'pending'
    returning *
  `;
  return row ?? null;
}

// ── Admin tạo lệnh thay cho user ─────────────────────────────
// (Admin có quyền tự nạp/rút cho user thường)
export async function createTransactionForUser({
  type, amount, bank, account_no, account_name,
  user_id, user_full_name, note = '',
  admin_id,
}) {
  const [row] = await sql`
    insert into transactions (
      type, amount, bank, account_no, account_name,
      user_id, user_full_name, note,
      status, approved_by, approved_at,
      created_at, expired_at
    ) values (
      ${type}, ${amount}, ${bank}, ${account_no}, ${account_name},
      ${user_id}, ${user_full_name}, ${note},
      'approved', ${admin_id}, now(),
      now(), now() + interval '5 minutes'
    )
    returning *
  `;
  return row;
}

// ── Thống kê ─────────────────────────────────────────────────
export async function getTransactionStats(userId = null) {
  await runAutoTimeout();

  const [row] = userId
    ? await sql`
        select
          count(*)                                           as total,
          count(*) filter (where status = 'pending')         as pending_count,
          count(*) filter (where status = 'approved')        as approved_count,
          count(*) filter (where status = 'rejected')        as rejected_count,
          count(*) filter (where status = 'timeout')         as timeout_count,
          coalesce(sum(amount) filter (where type = 'deposit'  and status = 'approved'), 0) as total_deposit,
          coalesce(sum(amount) filter (where type = 'withdraw' and status = 'approved'), 0) as total_withdraw
        from transactions
        where user_id = ${userId}
      `
    : await sql`
        select
          count(*)                                           as total,
          count(*) filter (where status = 'pending')         as pending_count,
          count(*) filter (where status = 'approved')        as approved_count,
          count(*) filter (where status = 'rejected')        as rejected_count,
          count(*) filter (where status = 'timeout')         as timeout_count,
          coalesce(sum(amount) filter (where type = 'deposit'  and status = 'approved'), 0) as total_deposit,
          coalesce(sum(amount) filter (where type = 'withdraw' and status = 'approved'), 0) as total_withdraw
        from transactions
      `;

  return {
    total:         Number(row.total),
    pendingCount:  Number(row.pending_count),
    approvedCount: Number(row.approved_count),
    rejectedCount: Number(row.rejected_count),
    timeoutCount:  Number(row.timeout_count),
    totalDeposit:  Number(row.total_deposit),
    totalWithdraw: Number(row.total_withdraw),
  };
}
