// Found item logic: save a new report, read reports back.
const pool = require('../config/db');
const { categoryExists } = require('./category.service');
const { queueMatchEmails } = require('./email.service');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

const SELECT_FOUND_ITEM = `
  SELECT f.id, f.title, f.description, f.category_id, c.name AS category,
         f.location_found, f.date_found, f.current_location, f.photo_url,
         f.status, f.created_at
  FROM found_items f
  JOIN categories c ON c.id = f.category_id`;

async function getFoundItemById(id) {
  const [rows] = await pool.query(`${SELECT_FOUND_ITEM} WHERE f.id = ?`, [id]);
  if (rows.length === 0) throw httpError(404, 'Found item not found');
  return rows[0];
}

async function createFoundItem(userId, data) {
  if (!(await categoryExists(data.categoryId))) {
    throw httpError(400, 'Please choose a valid category');
  }

  const [result] = await pool.query(
    `INSERT INTO found_items
       (user_id, category_id, title, description, location_found, date_found, current_location)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, data.categoryId, data.title, data.description, data.location, data.dateTime, data.currentLocation]
  );

  // SCRUM-39: email the owners of matching lost items.
  // A problem with emails must never stop the report from being saved.
  try {
    await queueMatchEmails(pool, result.insertId);
  } catch (err) {
    console.error('Could not queue match emails:', err.message);
  }

  return getFoundItemById(result.insertId);
}

async function listMyFoundItems(userId) {
  const [rows] = await pool.query(
    `${SELECT_FOUND_ITEM} WHERE f.user_id = ? ORDER BY f.date_found DESC`,
    [userId]
  );
  return rows;
}

module.exports = { createFoundItem, getFoundItemById, listMyFoundItems };