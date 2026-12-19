// Admin logic: manage all items, block users, read the log and stats.
// Every change is written to admin_logs in the same transaction.
const pool = require('../config/db');
const { queueEmailSafely } = require('./email.service');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Runs fn(conn) inside a transaction: all changes are saved, or none.
async function inTransaction(fn) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function writeLog(conn, adminId, action, targetType, targetId, details) {
  await conn.query(
    `INSERT INTO admin_logs (admin_id, action, target_type, target_id, details)
     VALUES (?, ?, ?, ?, ?)`,
    [adminId, action, targetType, targetId, details ? String(details).slice(0, 255) : null]
  );
}

// Table and names that differ between lost and found items.
const KINDS = {
  lost: {
    table: 'lost_items',
    targetType: 'lost_item',
    locationCol: 'location_lost',
    dateCol: 'date_lost',
    closingStatus: 'closed',
  },
  found: {
    table: 'found_items',
    targetType: 'found_item',
    locationCol: 'location_found',
    dateCol: 'date_found',
    closingStatus: 'returned',
  },
};

function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

// ---------- Items ----------

async function listItems(kind, { status, keyword }) {
  const k = KINDS[kind];
  const where = [];
  const params = [];

  if (status) {
    where.push('i.status = ?');
    params.push(status);
  }
  if (keyword) {
    const like = `%${escapeLike(keyword)}%`;
    where.push('(i.title LIKE ? OR i.description LIKE ?)');
    params.push(like, like);
  }

  const extra = kind === 'found' ? ', i.current_location' : '';
  const [rows] = await pool.query(
    `SELECT i.id, i.title, i.description, c.name AS category,
            i.${k.locationCol} AS location, i.${k.dateCol} AS item_date${extra},
            i.status, i.created_at,
            u.id AS owner_id, u.full_name AS owner_name, u.email AS owner_email
     FROM ${k.table} i
     JOIN categories c ON c.id = i.category_id
     JOIN users u ON u.id = i.user_id
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY i.created_at DESC
     LIMIT 200`,
    params
  );
  return rows;
}

async function changeItemStatus(kind, itemId, newStatus, adminId) {
  const k = KINDS[kind];

  return inTransaction(async (conn) => {
    const [rows] = await conn.query(
      `SELECT id, status, user_id, title FROM ${k.table} WHERE id = ? FOR UPDATE`,
      [itemId]
    );
    if (rows.length === 0) throw httpError(404, 'Item not found');

    const oldStatus = rows[0].status;
    if (oldStatus === newStatus) {
      throw httpError(409, `The item is already "${newStatus}"`);
    }

    await conn.query(`UPDATE ${k.table} SET status = ? WHERE id = ?`, [newStatus, itemId]);

    const action = newStatus === k.closingStatus ? 'close_item' : 'edit_item';
    await writeLog(conn, adminId, action, k.targetType, itemId, `Status: ${oldStatus} -> ${newStatus}`);

    // SCRUM-39: tell the person who posted the item.
    if (kind === 'found' && newStatus === 'returned') {
      await queueEmailSafely(conn, {
        userId: rows[0].user_id,
        type: 'item_returned',
        vars: { item_title: rows[0].title },
        foundItemId: itemId,
      });
    }
    if (kind === 'lost' && newStatus === 'closed') {
      await queueEmailSafely(conn, {
        userId: rows[0].user_id,
        type: 'item_closed',
        vars: { item_title: rows[0].title },
        lostItemId: itemId,
      });
    }

    return { id: itemId, kind, old_status: oldStatus, status: newStatus };
  });
}

async function deleteItem(kind, itemId, adminId) {
  const k = KINDS[kind];

  return inTransaction(async (conn) => {
    const [rows] = await conn.query(
      `SELECT id, title FROM ${k.table} WHERE id = ? FOR UPDATE`,
      [itemId]
    );
    if (rows.length === 0) throw httpError(404, 'Item not found');

    // Other tables point at items (foreign keys), so handle them first,
    // otherwise MySQL can refuse the delete and the admin gets a 500 error.
    let claimsDeleted = 0;
    if (kind === 'found') {
      // A claim cannot exist without its found item: remove the claims too.
      const [res] = await conn.query('DELETE FROM item_claims WHERE found_item_id = ?', [itemId]);
      claimsDeleted = res.affectedRows;
    } else {
      // The claim is about a found item and stays; only the link to this lost report is removed.
      await conn.query('UPDATE item_claims SET lost_item_id = NULL WHERE lost_item_id = ?', [itemId]);
    }

    // SCRUM-39: matches go with the item; emails stay in the outbox without the link.
    const linkCol = kind === 'found' ? 'found_item_id' : 'lost_item_id';
    await conn.query(`DELETE FROM item_matches WHERE ${linkCol} = ?`, [itemId]);
    await conn.query(`UPDATE email_notifications SET ${linkCol} = NULL WHERE ${linkCol} = ?`, [itemId]);

    await conn.query(`DELETE FROM ${k.table} WHERE id = ?`, [itemId]);
    const details = `Deleted: ${rows[0].title}` + (claimsDeleted ? ` (and ${claimsDeleted} claim(s))` : '');
    await writeLog(conn, adminId, 'delete_item', k.targetType, itemId, details);

    return { id: itemId, kind, deleted: true, claims_deleted: claimsDeleted };
  });
}

// ---------- Users ----------

async function listUsers(keyword) {
  const params = [];
  let where = '';
  if (keyword) {
    const like = `%${escapeLike(keyword)}%`;
    where = 'WHERE u.full_name LIKE ? OR u.email LIKE ? OR u.student_id LIKE ?';
    params.push(like, like, like);
  }
  const [rows] = await pool.query(
    `SELECT u.id, u.full_name, u.email, u.student_id, u.phone, u.role, u.created_at,
            (b.id IS NOT NULL) AS is_blocked, b.reason AS blocked_reason
     FROM users u
     LEFT JOIN blocked_users b ON b.user_id = u.id
     ${where}
     ORDER BY u.created_at DESC
     LIMIT 200`,
    params
  );
  return rows.map((r) => ({ ...r, is_blocked: Boolean(r.is_blocked) }));
}

async function blockUser(userId, adminId, reason) {
  if (userId === adminId) throw httpError(400, 'You cannot block yourself');

  return inTransaction(async (conn) => {
    const [users] = await conn.query('SELECT id, role FROM users WHERE id = ? FOR UPDATE', [userId]);
    if (users.length === 0) throw httpError(404, 'User not found');
    if (users[0].role === 'admin') throw httpError(403, 'Admin accounts cannot be blocked');

    try {
      await conn.query(
        'INSERT INTO blocked_users (user_id, blocked_by, reason) VALUES (?, ?, ?)',
        [userId, adminId, reason]
      );
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') throw httpError(409, 'This user is already blocked');
      throw err;
    }

    await writeLog(conn, adminId, 'block_user', 'user', userId, reason);
    return { user_id: userId, blocked: true, reason };
  });
}

async function unblockUser(userId, adminId) {
  return inTransaction(async (conn) => {
    const [result] = await conn.query('DELETE FROM blocked_users WHERE user_id = ?', [userId]);
    if (result.affectedRows === 0) throw httpError(404, 'This user is not blocked');

    await writeLog(conn, adminId, 'unblock_user', 'user', userId, null);
    return { user_id: userId, blocked: false };
  });
}

// Used by login and by the token check, so blocking really works.
async function getBlock(userId) {
  const [rows] = await pool.query(
    'SELECT reason FROM blocked_users WHERE user_id = ?',
    [userId]
  );
  return rows[0] || null;
}

// ---------- Log and stats ----------

async function listLogs(limit) {
  const [rows] = await pool.query(
    `SELECT l.id, l.action, l.target_type, l.target_id, l.details, l.created_at,
            u.id AS admin_id, u.full_name AS admin_name
     FROM admin_logs l
     JOIN users u ON u.id = l.admin_id
     ORDER BY l.created_at DESC, l.id DESC
     LIMIT ?`,
    [limit]
  );
  return rows;
}

async function getStats() {
  const [[lost]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status = 'open'), 0)   AS open_count,
            COALESCE(SUM(status = 'found'), 0)  AS found_count,
            COALESCE(SUM(status = 'closed'), 0) AS closed_count
     FROM lost_items`
  );
  const [[found]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status = 'unclaimed'), 0) AS unclaimed_count,
            COALESCE(SUM(status = 'claimed'), 0)   AS claimed_count,
            COALESCE(SUM(status = 'returned'), 0)  AS returned_count
     FROM found_items`
  );
  const [[claims]] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(status = 'pending'), 0)  AS pending_count,
            COALESCE(SUM(status = 'approved'), 0) AS approved_count,
            COALESCE(SUM(status = 'rejected'), 0) AS rejected_count
     FROM item_claims`
  );
  const [[users]] = await pool.query(
    'SELECT (SELECT COUNT(*) FROM users) AS total, (SELECT COUNT(*) FROM blocked_users) AS blocked'
  );

  const num = (obj) => Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, Number(v)]));
  return {
    lost_items: num(lost),
    found_items: num(found),
    claims: num(claims),
    users: num(users),
  };
}

module.exports = {
  listItems,
  changeItemStatus,
  deleteItem,
  listUsers,
  blockUser,
  unblockUser,
  getBlock,
  writeLog,
  inTransaction,
  listLogs,
  getStats,
};