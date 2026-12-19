// Lost item logic: save a new report, read reports back.
const pool = require('../config/db');
const { categoryExists } = require('./category.service');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const SELECT_LOST_ITEM = `
  SELECT l.id, l.title, l.description, l.category_id, c.name AS category,
         l.location_lost, l.date_lost, l.photo_url, l.status, l.created_at
  FROM lost_items l
  JOIN categories c ON c.id = l.category_id`;

async function getLostItemById(id) {
  const [rows] = await pool.query(`${SELECT_LOST_ITEM} WHERE l.id = ?`, [id]);
  if (rows.length === 0) throw httpError(404, 'Lost item not found');
  return rows[0];
}

async function createLostItem(userId, data) {
  if (!(await categoryExists(data.categoryId))) {
    throw httpError(400, 'Please choose a valid category');
  }

  const [result] = await pool.query(
    `INSERT INTO lost_items (user_id, category_id, title, description, location_lost, date_lost)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, data.categoryId, data.title, data.description, data.location, data.dateTime]
  );

  return getLostItemById(result.insertId);
}

async function listMyLostItems(userId) {
  const [rows] = await pool.query(
    `${SELECT_LOST_ITEM} WHERE l.user_id = ? ORDER BY l.date_lost DESC`,
    [userId]
  );
  return rows;
}

module.exports = { createLostItem, getLostItemById, listMyLostItems };