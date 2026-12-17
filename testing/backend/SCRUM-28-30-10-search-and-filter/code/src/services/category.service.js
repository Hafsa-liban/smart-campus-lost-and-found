// Category lookups: list all categories, check one exists.
const pool = require('../config/db');

async function listCategories() {
  const [rows] = await pool.query('SELECT id, name FROM categories ORDER BY name');
  return rows;
}

async function categoryExists(id) {
  const [rows] = await pool.query('SELECT id FROM categories WHERE id = ?', [id]);
  return rows.length > 0;
}

module.exports = { listCategories, categoryExists };