// SCRUM-57 language routes:
//   GET /api/languages      - available languages (no login needed)
//   GET /api/languages/me   - my saved language (login required)
//   PUT /api/languages/me   - save my language { language: "en" | "tr" } (login required)
const express = require('express');
const pool = require('../config/db');
const { requireAuth } = require('../middleware/auth');
const languageService = require('../services/language.service');

const router = express.Router();

router.get('/', async (req, res) => {
  const languages = await languageService.listLanguages();
  res.status(200).json({ success: true, current: req.lang, languages });
});

router.get('/me', requireAuth, async (req, res) => {
  const language = await languageService.getUserLanguage(pool, req.user.id);
  res.status(200).json({ success: true, language });
});

router.put('/me', requireAuth, async (req, res) => {
  const language = await languageService.setUserLanguage(req.user.id, (req.body || {}).language);
  res.status(200).json({ success: true, message: 'Language saved', language });
});

module.exports = router;