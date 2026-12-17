// GET /api/search        – search lost AND found items
// GET /api/search/lost   – search open lost items
// GET /api/search/found  – search unclaimed found items
// Filters (all optional): keyword, category_id, location, date_from, date_to
const express = require('express');
const { searchAll, searchLost, searchFound } = require('../controllers/search.controller');

const router = express.Router();

router.get('/', searchAll);
router.get('/lost', searchLost);
router.get('/found', searchFound);

module.exports = router;