// SCRUM-57: uses Hafsa's language tables (SCRUM-58):
//   languages              - en, tr
//   user_languages         - each user's preferred language
//   category_translations  - category names in other languages
const pool = require('../config/db');

const DEFAULT_LANGUAGE = 'en';

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function listLanguages() {
  const [rows] = await pool.query(
    'SELECT code, name FROM languages WHERE is_active = TRUE ORDER BY code'
  );
  return rows;
}

// A user's saved language, or English if they never chose one.
// `db` can be a transaction connection or the pool.
async function getUserLanguage(db, userId) {
  const [rows] = await db.query(
    'SELECT language_code FROM user_languages WHERE user_id = ?',
    [userId]
  );
  return rows.length > 0 ? rows[0].language_code : DEFAULT_LANGUAGE;
}

async function setUserLanguage(userId, code) {
  const lang = typeof code === 'string' ? code.trim().toLowerCase() : '';
  const [langs] = await pool.query(
    'SELECT code FROM languages WHERE code = ? AND is_active = TRUE',
    [lang]
  );
  if (langs.length === 0) throw httpError(400, 'Language must be en or tr');

  await pool.query(
    `INSERT INTO user_languages (user_id, language_code) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE language_code = VALUES(language_code)`,
    [userId, lang]
  );
  return lang;
}

// Categories with the English "name" (the stored value) and a "label"
// in the chosen language (falls back to English when there is no translation).
async function listCategories(lang) {
  const [rows] = await pool.query(
    `SELECT c.id, c.name, COALESCE(ct.name, c.name) AS label
     FROM categories c
     LEFT JOIN category_translations ct
       ON ct.category_id = c.id AND ct.language_code = ?
     ORDER BY label`,
    [lang]
  );
  return rows;
}

module.exports = {
  DEFAULT_LANGUAGE,
  listLanguages,
  getUserLanguage,
  setUserLanguage,
  listCategories,
};