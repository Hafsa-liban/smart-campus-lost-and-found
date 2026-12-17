// Student (login required):
//   POST  /api/claims              – submit a claim on a found item
//   GET   /api/claims/mine         – my claims and their status
// Staff / admin only:
//   GET   /api/claims?status=...   – list claims to review
//   GET   /api/claims/:id          – one claim with full details
//   PATCH /api/claims/:id/review   – approve or reject
const express = require('express');
const { create, listMine, list, getOne, review } = require('../controllers/claim.controller');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

const router = express.Router();
const staffOnly = requireRole('staff', 'admin');

router.post('/', requireAuth, create);
router.get('/mine', requireAuth, listMine);
router.get('/', requireAuth, staffOnly, list);
router.get('/:id', requireAuth, staffOnly, getOne);
router.patch('/:id/review', requireAuth, staffOnly, review);

module.exports = router;