// Search logic: builds the SQL from the chosen filters.
const pool = require('../config/db');

// Treat % and _ typed by the user as normal characters, not wildcards.
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

// Adds one WHERE condition per filter that was filled in.
function buildFilters(filters, alias, locationCol, dateCol) {
  const where = [];
  const params = [];

  if (filters.keyword) {
    const k = `%${escapeLike(filters.keyword)}%`;
    where.push(`(${alias}.title LIKE ? OR ${alias}.description LIKE ?)`);
    params.push(k, k);
  }
  if (filters.categoryId) {
    where.push(`${alias}.category_id = ?`);
    params.push(filters.categoryId);
  }
  if (filters.location) {
    where.push(`${alias}.${locationCol} LIKE ?`);
    params.push(`%${escapeLike(filters.location)}%`);
  }
  if (filters.dateFrom) {
    where.push(`${alias}.${dateCol} >= ?`);
    params.push(`${filters.dateFrom} 00:00:00`);
  }
  if (filters.dateTo) {
    where.push(`${alias}.${dateCol} <= ?`);
    params.push(`${filters.dateTo} 23:59:59`);
  }

  return { where, params };
}

async function searchLost(filters) {
  const { where, params } = buildFilters(filters, 'l', 'location_lost', 'date_lost');
  where.unshift("l.status = 'open'");

  const [rows] = await pool.query(
    `SELECT l.id, l.title, l.description, l.category_id, c.name AS category,
            l.location_lost, l.date_lost, l.photo_url, l.status
     FROM lost_items l
     JOIN categories c ON c.id = l.category_id
     WHERE ${where.join(' AND ')}
     ORDER BY l.date_lost DESC
     LIMIT 100`,
    params
  );
  return rows;
}

async function searchFound(filters) {
  const { where, params } = buildFilters(filters, 'f', 'location_found', 'date_found');
  // found_items.status is 'open' | 'matched' | 'closed' (there is no 'unclaimed').
  where.unshift("f.status = 'open'");

  const [rows] = await pool.query(
    `SELECT f.id, f.title, f.description, f.category_id, c.name AS category,
            f.location_found, f.date_found, f.current_location, f.photo_url, f.status
     FROM found_items f
     JOIN categories c ON c.id = f.category_id
     WHERE ${where.join(' AND ')}
     ORDER BY f.date_found DESC
     LIMIT 100`,
    params
  );
  return rows;
}

async function searchAll(filters) {
  const [lost, found] = await Promise.all([searchLost(filters), searchFound(filters)]);
  return { lost, found };
}

module.exports = { searchLost, searchFound, searchAll };