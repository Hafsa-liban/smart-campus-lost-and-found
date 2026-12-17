// Handles HTTP requests for /api/admin.
const adminService = require('../services/admin.service');
const {
  validateListFilters,
  validateKeyword,
  validateStatusChange,
  validateBlock,
  parseId,
} = require('../validators/admin.validator');

function badRequest(res, errors) {
  return res.status(400).json({ success: false, message: errors[0], errors });
}

function invalidId(res) {
  return res.status(400).json({ success: false, message: 'Invalid id' });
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
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
  const logs = await adminService.listLogs(limit);
  res.status(200).json({ success: true, count: logs.length, logs });
}

async function getStats(req, res) {
  const stats = await adminService.getStats();
  res.status(200).json({ success: true, stats });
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
};