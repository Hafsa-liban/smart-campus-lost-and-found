// GET /api/categories - categories for the form dropdowns.
// SCRUM-57: "name" is the stored English value; "label" is in the language
// the page asked for (Accept-Language), from Hafsa's category_translations.
const express = require('express');
const { listCategories } = require('../services/language.service');

const router = express.Router();

router.get('/', async (req, res) => {
  const categories = await listCategories(req.lang || 'en');
  res.status(200).json({ success: true, categories });
});

module.exports = router;