// POST /api/lost-items       – report a lost item (login required)
// GET  /api/lost-items/mine  – my lost item reports (login required)
// GET  /api/lost-items/:id   – one lost item
const express = require('express');
const { create, listMine, getOne } = require('../controllers/lostItem.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, create);
router.get('/mine', requireAuth, listMine);
router.get('/:id', getOne);

module.exports = router;