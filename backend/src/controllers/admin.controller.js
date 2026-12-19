// Handles HTTP requests for /api/admin.
const adminService = require('../services/admin.service');
const { listEmails, processQueue } = require('../services/email.service');
const {
  checkOnce,
  validateListFilters,
  validateKeyword,
  validateStatusChange,
  validateBlock,
  parseId,
} = require('../validators/admin.validator');

const EMAIL_STATUSES = ['pending', 'sent', 'failed'];

function badRequest(res, errors) {
  return res.status(400).json({ success: false, message: errors[0], errors });
}

function invalidId(res) {
  return res.status(400).json({ success: false, message: 'Invalid id' });
}

function readLimit(query) {
  return Math.min(Math.max(parseInt(query.limit, 10) || 50, 1), 200);
}

// ---------- Items (kind = 'lost' or 'found') ----------

function listItems(kind) {
  return async (req, res) => {
    const { errors, filters } = validateListFilters(req.query || {}, kind);
    if (errors.length > 0) return badRequest(res, errors);
    const items = await adminService.listItems(kind, filters);
    res.status(200).json({ success: true, count: items.length, items });
  };
}

function changeStatus(kind) {
  return async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return invalidId(res);
    const { errors, status } = validateStatusChange(req.body || {}, kind);
    if (errors.length > 0) return badRequest(res, errors);
    const result = await adminService.changeItemStatus(kind, id, status, req.user.id);
    res.status(200).json({ success: true, message: `Status changed to ${status}`, result });
  };
}

function deleteItem(kind) {
  return async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return invalidId(res);
    const result = await adminService.deleteItem(kind, id, req.user.id);
    res.status(200).json({ success: true, message: 'Item deleted', result });
  };
}

// ---------- Users ----------

async function listUsers(req, res) {
  const { errors, keyword } = validateKeyword(req.query || {});
  if (errors.length > 0) return badRequest(res, errors);
  const users = await adminService.listUsers(keyword);
  res.status(200).json({ success: true, count: users.length, users });
}

async function blockUser(req, res) {
  const id = parseId(req.params.id);
  if (!id) return invalidId(res);
  const { errors, reason } = validateBlock(req.body || {});
  if (errors.length > 0) return badRequest(res, errors);
  const result = await adminService.blockUser(id, req.user.id, reason);
  res.status(200).json({ success: true, message: 'User blocked', result });
}

async function unblockUser(req, res) {
  const id = parseId(req.params.id);
  if (!id) return invalidId(res);
  const result = await adminService.unblockUser(id, req.user.id);
  res.status(200).json({ success: true, message: 'User unblocked', result });
}

// ---------- Log and stats ----------

async function listLogs(req, res) {
  const logs = await adminService.listLogs(readLimit(req.query));
  res.status(200).json({ success: true, count: logs.length, logs });
}

async function getStats(req, res) {
  const stats = await adminService.getStats();
  res.status(200).json({ success: true, stats });
}

// ---------- Emails (SCRUM-39) ----------

async function listEmailOutbox(req, res) {
  const errors = [];
  checkOnce(req.query, ['status'], errors);
  if (errors.length > 0) return badRequest(res, errors);

  const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';
  if (status && !EMAIL_STATUSES.includes(status)) {
    return badRequest(res, ['Status must be pending, sent or failed']);
  }
  const emails = await listEmails(status || null, readLimit(req.query));
  res.status(200).json({ success: true, count: emails.length, emails });
}

async function sendEmailsNow(req, res) {
  const result = await processQueue();
  res.status(200).json({ success: true, message: 'Email queue processed', result });
}

module.exports = {
  listItems,
  changeStatus,
  deleteItem,
  listUsers,
  blockUser,
  unblockUser,
  listLogs,
  getStats,
  listEmailOutbox,
  sendEmailsNow,
};