// GET /api/categories – list of categories for the form dropdown.
const express = require('express');
const { listCategories } = require('../services/category.service');

const router = express.Router();

router.get('/', async (req, res) => {
  const categories = await listCategories();
  res.status(200).json({ success: true, categories });
});

module.exports = router;