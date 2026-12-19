// Email notifications, using Hafsa's tables (SCRUM-40):
//   email_templates     - the wording, with {{placeholders}}
//   email_notifications - the outbox: pending -> sent / failed
//   item_matches        - possible lost <-> found matches
// SCRUM-57: users who chose Turkish get the Turkish template when one exists
//   (email_template_translations, SCRUM-58).
//
// EMAIL_MODE=console prints emails in the server terminal (for testing).
// EMAIL_MODE=smtp    really sends them with the SMTP_* settings in .env.
// EMAIL_TEST_RECIPIENT (optional) sends EVERY email to that one address instead.
const nodemailer = require('nodemailer');
const pool = require('../config/db');
const { getUserLanguage, DEFAULT_LANGUAGE } = require('./language.service');

const MAX_ATTEMPTS = 3;

// Words the code fills in itself, in each language.
const FALLBACK_LOCATION = { en: 'the Security Desk', tr: 'Güvenlik Masası' };

// Replaces {{name}} with its value; unknown placeholders become empty text.
function fillTemplate(text, vars) {
  return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, key) =>
    vars[key] === undefined || vars[key] === null ? '' : String(vars[key])
  );
}

// Saves one email in the outbox as "pending", in the user's language.
// `db` is a transaction connection (so the email is saved together with the
// change that caused it) or the pool.
async function queueEmail(db, { userId, type, vars = {}, lostItemId = null, foundItemId = null }) {
  const [users] = await db.query('SELECT full_name, email FROM users WHERE id = ?', [userId]);
  if (users.length === 0) return null;

  const [templates] = await db.query(
    'SELECT id, subject, body FROM email_templates WHERE type = ?',
    [type]
  );
  if (templates.length === 0) throw new Error(`No email template for "${type}"`);

  let subjectTemplate = templates[0].subject;
  let bodyTemplate = templates[0].body;
  let lang = DEFAULT_LANGUAGE;

  // SCRUM-57: use the user's language when a translation of this template exists.
  const userLang = await getUserLanguage(db, userId);
  if (userLang !== DEFAULT_LANGUAGE) {
    const [translated] = await db.query(
      `SELECT subject, body FROM email_template_translations
       WHERE template_id = ? AND language_code = ?`,
      [templates[0].id, userLang]
    );
    if (translated.length > 0) {
      subjectTemplate = translated[0].subject;
      bodyTemplate = translated[0].body;
      lang = userLang;
    }
  }

  const allVars = { full_name: users[0].full_name, ...vars };
  if (allVars.current_location === FALLBACK_LOCATION.en && FALLBACK_LOCATION[lang]) {
    allVars.current_location = FALLBACK_LOCATION[lang];
  }

  const subject = fillTemplate(subjectTemplate, allVars).slice(0, 200);
  const body = fillTemplate(bodyTemplate, allVars);

  const [result] = await db.query(
    `INSERT INTO email_notifications
       (user_id, type, to_email, subject, body, lost_item_id, found_item_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [userId, type, users[0].email, subject, body, lostItemId, foundItemId]
  );
  return result.insertId;
}

// Same as queueEmail, but an email problem (e.g. a missing template) is only
// logged, so it never stops the action that caused the email.
// Deadlocks, lock timeouts and lost connections are passed on, because the
// caller's transaction must then be rolled back.
async function queueEmailSafely(db, email) {
  try {
    return await queueEmail(db, email);
  } catch (err) {
    if (err.fatal || ['ER_LOCK_DEADLOCK', 'ER_LOCK_WAIT_TIMEOUT'].includes(err.code)) throw err;
    console.error(`Could not queue ${email.type} email:`, err.message);
    return null;
  }
}

// When a found item is reported: find open lost items in the same category
// that were lost up to 30 days before it was found, save each match, and email
// the owner. Returns how many new matches were made.
async function queueMatchEmails(db, foundItemId) {
  const [candidates] = await db.query(
    `SELECT l.id AS lost_item_id, l.user_id, l.title, f.current_location
     FROM found_items f
     JOIN lost_items l
       ON  l.category_id = f.category_id
       AND l.status = 'open'
       AND l.user_id <> f.user_id
       AND f.date_found >= DATE(l.date_lost)
       AND f.date_found <  l.date_lost + INTERVAL 30 DAY
     WHERE f.id = ?`,
    [foundItemId]
  );

  let made = 0;
  for (const m of candidates) {
    const [r] = await db.query(
      'INSERT IGNORE INTO item_matches (lost_item_id, found_item_id) VALUES (?, ?)',
      [m.lost_item_id, foundItemId]
    );
    if (r.affectedRows === 0) continue; // this match was already known

    await queueEmail(db, {
      userId: m.user_id,
      type: 'match_found',
      vars: { item_title: m.title, current_location: m.current_location || FALLBACK_LOCATION.en },
      lostItemId: m.lost_item_id,
      foundItemId,
    });
    made += 1;
  }
  return made;
}

// ---------- Sending ----------

let transporter = null;

function getTransporter() {
  if (process.env.EMAIL_MODE !== 'smtp') return null;
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

async function deliver(email) {
  const testTo = (process.env.EMAIL_TEST_RECIPIENT || '').trim();
  const to = testTo || email.to_email;
  const subject = testTo ? `[TEST for ${email.to_email}] ${email.subject}` : email.subject;

  const t = getTransporter();
  if (!t) {
    console.log(
      `\n----- EMAIL (console mode) -----\nTo: ${to}\nSubject: ${subject}\n\n${email.body}\n--------------------------------`
    );
    return;
  }
  await t.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    text: email.body,
  });
}

let running = false;

// Sends pending emails, and retries failed ones up to MAX_ATTEMPTS times.
async function processQueue(limit = 20) {
  if (running) return { sent: 0, failed: 0, busy: true };
  running = true;
  let sent = 0;
  let failed = 0;

  try {
    const [rows] = await pool.query(
      `SELECT id, to_email, subject, body
       FROM email_notifications
       WHERE status IN ('pending', 'failed') AND attempts < ?
       ORDER BY created_at, id
       LIMIT ?`,
      [MAX_ATTEMPTS, limit]
    );

    for (const email of rows) {
      try {
        await deliver(email);
        await pool.query(
          `UPDATE email_notifications
           SET status = 'sent', attempts = attempts + 1, sent_at = NOW(), error_message = NULL
           WHERE id = ?`,
          [email.id]
        );
        sent += 1;
      } catch (err) {
        await pool.query(
          `UPDATE email_notifications
           SET status = 'failed', attempts = attempts + 1, error_message = ?
           WHERE id = ?`,
          [String(err.message).slice(0, 255), email.id]
        );
        failed += 1;
      }
    }
  } finally {
    running = false;
  }

  return { sent, failed };
}

// Sends the queue every `intervalMs` milliseconds while the server runs.
function startEmailWorker(intervalMs = 30000) {
  const tick = () =>
    processQueue().catch((err) => console.error('Email worker error:', err.message));
  setTimeout(tick, 3000);
  return setInterval(tick, intervalMs);
}

// For the admin outbox page.
async function listEmails(status, limit) {
  const params = [];
  let where = '';
  if (status) {
    where = 'WHERE e.status = ?';
    params.push(status);
  }
  params.push(limit);
  const [rows] = await pool.query(
    `SELECT e.id, e.type, e.to_email, e.subject, e.body, e.status, e.attempts,
            e.error_message, e.created_at, e.sent_at,
            e.lost_item_id, e.found_item_id, u.full_name AS user_name
     FROM email_notifications e
     JOIN users u ON u.id = e.user_id
     ${where}
     ORDER BY e.created_at DESC, e.id DESC
     LIMIT ?`,
    params
  );
  return rows;
}

module.exports = {
  fillTemplate,
  queueEmail,
  queueEmailSafely,
  queueMatchEmails,
  processQueue,
  startEmailWorker,
  listEmails,
};