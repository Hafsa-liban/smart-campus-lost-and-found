// Claim logic: submit a claim, list claims, approve or reject.
const pool = require('../config/db');
const { writeLog } = require('./admin.service');
const { queueEmail, queueEmailSafely } = require('./email.service');

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// "CLM-000004": the reference shown to the student.
function referenceFor(id) {
  return `CLM-${String(id).padStart(6, '0')}`;
}

function withReference(row) {
  return { reference: referenceFor(row.id), ...row };
}

// Turns the explanation and the answers into one readable text for staff.
function buildProofText(explanation, answers) {
  const lines = [`Why it is mine: ${explanation}`, ''];
  for (const { question, answer } of answers) {
    lines.push(`${question}: ${answer}`);
  }
  return lines.join('\n');
}

// What a student sees about their own claims.
const SELECT_MY_CLAIM = `
  SELECT ic.id, ic.status, ic.review_note, ic.created_at, ic.reviewed_at,
         ic.found_item_id, f.title AS item_title, c.name AS category,
         f.location_found, f.date_found, f.current_location,
         ic.lost_item_id, ic.proof_details
  FROM item_claims ic
  JOIN found_items f ON f.id = ic.found_item_id
  JOIN categories c ON c.id = f.category_id`;

// What staff see: the claim, the item, and who is claiming it.
const SELECT_STAFF_CLAIM = `
  SELECT ic.id, ic.status, ic.proof_details, ic.review_note, ic.created_at, ic.reviewed_at,
         ic.found_item_id, f.title AS item_title, c.name AS category,
         f.description AS item_description, f.location_found, f.date_found,
         f.current_location, f.status AS item_status,
         ic.lost_item_id, l.title AS lost_item_title, l.description AS lost_item_description,
         u.id AS claimant_id, u.full_name AS claimant_name, u.email AS claimant_email,
         u.student_id AS claimant_student_id, u.phone AS claimant_phone,
         r.full_name AS reviewed_by_name
  FROM item_claims ic
  JOIN found_items f ON f.id = ic.found_item_id
  JOIN categories c ON c.id = f.category_id
  JOIN users u ON u.id = ic.claimant_id
  LEFT JOIN lost_items l ON l.id = ic.lost_item_id
  LEFT JOIN users r ON r.id = ic.reviewed_by`;

async function getMyClaimById(id) {
  const [rows] = await pool.query(`${SELECT_MY_CLAIM} WHERE ic.id = ?`, [id]);
  if (rows.length === 0) throw httpError(404, 'Claim not found');
  return withReference(rows[0]);
}

async function getClaimForStaff(id) {
  const [rows] = await pool.query(`${SELECT_STAFF_CLAIM} WHERE ic.id = ?`, [id]);
  if (rows.length === 0) throw httpError(404, 'Claim not found');
  return withReference(rows[0]);
}

async function createClaim(userId, data) {
  // 1. The found item must exist, still be unclaimed, and not be reported by this student.
  const [items] = await pool.query(
    'SELECT id, user_id, status, title FROM found_items WHERE id = ?',
    [data.foundItemId]
  );
  if (items.length === 0) throw httpError(404, 'Found item not found');
  if (items[0].status !== 'unclaimed') {
    throw httpError(409, 'This item has already been claimed or returned');
  }
  if (items[0].user_id === userId) {
    throw httpError(400, 'You reported this item as found, so you cannot claim it');
  }

  // 2. A linked lost report must belong to this student.
  if (data.lostItemId) {
    const [lost] = await pool.query(
      'SELECT id FROM lost_items WHERE id = ? AND user_id = ?',
      [data.lostItemId, userId]
    );
    if (lost.length === 0) throw httpError(400, 'That lost item report is not yours');
  }

  // 3. Save the claim. The database allows one claim per student per item.
  const proof = buildProofText(data.explanation, data.answers);
  let result;
  try {
    [result] = await pool.query(
      `INSERT INTO item_claims (found_item_id, lost_item_id, claimant_id, proof_details)
       VALUES (?, ?, ?, ?)`,
      [data.foundItemId, data.lostItemId, userId, proof]
    );
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') throw httpError(409, 'You have already claimed this item');
    throw err;
  }

  // 4. Keep the student's phone number on their profile, so staff can contact them.
  if (data.phone) {
    await pool.query('UPDATE users SET phone = ? WHERE id = ?', [data.phone, userId]);
  }

  // 5. SCRUM-39: tell the person who found the item. Never stops the claim.
  try {
    await queueEmail(pool, {
      userId: items[0].user_id,
      type: 'claim_submitted',
      vars: { item_title: items[0].title },
      foundItemId: data.foundItemId,
    });
  } catch (err) {
    console.error('Could not queue claim email:', err.message);
  }

  return getMyClaimById(result.insertId);
}

async function listMyClaims(userId) {
  const [rows] = await pool.query(
    `${SELECT_MY_CLAIM} WHERE ic.claimant_id = ? ORDER BY ic.created_at DESC`,
    [userId]
  );
  return rows.map(withReference);
}

async function listClaims(status) {
  const params = [];
  let where = '';
  if (status) {
    where = 'WHERE ic.status = ?';
    params.push(status);
  }
  const [rows] = await pool.query(
    `${SELECT_STAFF_CLAIM} ${where} ORDER BY ic.created_at DESC LIMIT 200`,
    params
  );
  return rows.map(withReference);
}

async function reviewClaim(claimId, reviewerId, { decision, note }) {
  // Which item is this claim for? (needed to lock the item first)
  const [found] = await pool.query('SELECT found_item_id FROM item_claims WHERE id = ?', [claimId]);
  if (found.length === 0) throw httpError(404, 'Claim not found');
  const foundItemId = found[0].found_item_id;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Lock the item, then the claim, so two staff members can't approve
    // two different claims for the same item at the same moment.
    const [items] = await conn.query(
      'SELECT status, title, current_location FROM found_items WHERE id = ? FOR UPDATE',
      [foundItemId]
    );
    const [claims] = await conn.query(
      'SELECT id, claimant_id, lost_item_id, status FROM item_claims WHERE id = ? FOR UPDATE',
      [claimId]
    );
    const claim = claims[0];

    if (claim.status !== 'pending') {
      throw httpError(409, `This claim has already been ${claim.status}`);
    }
    if (claim.claimant_id === reviewerId) {
      throw httpError(403, 'You cannot review your own claim');
    }
    if (decision === 'approved' && items[0].status !== 'unclaimed') {
      throw httpError(409, 'This item has already been claimed or returned');
    }

    await conn.query(
      `UPDATE item_claims
       SET status = ?, reviewed_by = ?, review_note = ?, reviewed_at = NOW()
       WHERE id = ?`,
      [decision, reviewerId, note, claimId]
    );

    await writeLog(
      conn,
      reviewerId,
      decision === 'approved' ? 'approve_claim' : 'reject_claim',
      'claim',
      claimId,
      note
    );

    // SCRUM-39: tell the claimant the decision.
    const emailVars = {
      item_title: items[0].title,
      current_location: items[0].current_location || 'the Security Desk',
    };
    await queueEmailSafely(conn, {
      userId: claim.claimant_id,
      type: decision === 'approved' ? 'claim_approved' : 'claim_rejected',
      vars: emailVars,
      foundItemId,
    });

    if (decision === 'approved') {
      // The item now belongs to its owner.
      await conn.query("UPDATE found_items SET status = 'claimed' WHERE id = ?", [foundItemId]);

      // The student's own lost report is now solved.
      if (claim.lost_item_id) {
        await conn.query(
          "UPDATE lost_items SET status = 'found' WHERE id = ? AND status = 'open'",
          [claim.lost_item_id]
        );
      }

      // Any other pending claims on this item are rejected, logged and emailed.
      const [others] = await conn.query(
        `SELECT id, claimant_id FROM item_claims
         WHERE found_item_id = ? AND id <> ? AND status = 'pending'`,
        [foundItemId, claimId]
      );
      await conn.query(
        `UPDATE item_claims
         SET status = 'rejected', reviewed_by = ?,
             review_note = 'Another claim for this item was approved', reviewed_at = NOW()
         WHERE found_item_id = ? AND id <> ? AND status = 'pending'`,
        [reviewerId, foundItemId, claimId]
      );
      for (const other of others) {
        await writeLog(conn, reviewerId, 'reject_claim', 'claim', other.id,
          'Another claim for this item was approved');
        await queueEmailSafely(conn, {
          userId: other.claimant_id,
          type: 'claim_rejected',
          vars: emailVars,
          foundItemId,
        });
      }
    }

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getClaimForStaff(claimId);
}

module.exports = { createClaim, listMyClaims, listClaims, getClaimForStaff, reviewClaim };