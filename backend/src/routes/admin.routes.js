// All routes need login. Staff + admin may list items and change statuses;
// only admin may delete, manage users, read the log and manage emails.
//
// Staff + admin:
//   GET   /api/admin/stats
//   GET   /api/admin/lost-items?status=&keyword=
//   GET   /api/admin/found-items?status=&keyword=
//   PATCH /api/admin/lost-items/:id/status    { status: open | found | closed }
//   PATCH /api/admin/found-items/:id/status   { status: unclaimed | claimed | returned }
// Admin only:
//   DELETE /api/admin/lost-items/:id
//   DELETE /api/admin/found-items/:id
//   GET    /api/admin/users?keyword=
//   POST   /api/admin/users/:id/block         { reason }
//   POST   /api/admin/users/:id/unblock
//   GET    /api/admin/logs?limit=
//   GET    /api/admin/emails?status=&limit=   (SCRUM-39 outbox)
//   POST   /api/admin/emails/send             (send waiting emails now)
const express = require('express');
const admin = require('../controllers/admin.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

const router = express.Router();
const staffOrAdmin = requireRole('staff', 'admin');
const adminOnly = requireRole('admin');

router.use(requireAuth);

router.get('/stats', staffOrAdmin, admin.getStats);

router.get('/lost-items', staffOrAdmin, admin.listItems('lost'));
router.get('/found-items', staffOrAdmin, admin.listItems('found'));
router.patch('/lost-items/:id/status', staffOrAdmin, admin.changeStatus('lost'));
router.patch('/found-items/:id/status', staffOrAdmin, admin.changeStatus('found'));

router.delete('/lost-items/:id', adminOnly, admin.deleteItem('lost'));
router.delete('/found-items/:id', adminOnly, admin.deleteItem('found'));

router.get('/users', adminOnly, admin.listUsers);
router.post('/users/:id/block', adminOnly, admin.blockUser);
router.post('/users/:id/unblock', adminOnly, admin.unblockUser);

router.get('/logs', adminOnly, admin.listLogs);

router.get('/emails', adminOnly, admin.listEmailOutbox);
router.post('/emails/send', adminOnly, admin.sendEmailsNow);

module.exports = router;