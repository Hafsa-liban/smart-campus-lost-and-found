// POST /api/found-items       – report a found item (login required)
// GET  /api/found-items/mine  – my found item reports (login required)
// GET  /api/found-items/:id   – one found item
const express = require('express');
const { create, listMine, getOne } = require('../controllers/foundItem.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', requireAuth, create);
router.get('/mine', requireAuth, listMine);
router.get('/:id', getOne);

module.exports = router;