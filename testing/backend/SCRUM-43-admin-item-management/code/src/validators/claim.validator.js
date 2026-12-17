// Checks the input for submitting a claim and for reviewing one.

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function toPositiveInt(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Body sent by the claim page:
// { found_item_id, lost_item_id?, phone?, explanation,
//   answers: { "Brand and model": "Apple iPhone 13", ... } }
function validateClaim(body) {
  const errors = [];
  const foundItemId = toPositiveInt(body.found_item_id);
  const hasLost = body.lost_item_id !== undefined && body.lost_item_id !== null && body.lost_item_id !== '';
  const lostItemId = hasLost ? toPositiveInt(body.lost_item_id) : null;
  const phone = cleanText(body.phone) || null;
  const explanation = cleanText(body.explanation);

  if (!foundItemId) errors.push('Please choose the found item you want to claim');
  if (hasLost && !lostItemId) errors.push('Invalid lost item');
  if (phone && (!/^\+?[0-9\s()-]{10,20}$/.test(phone) || phone.replace(/\D/g, '').length < 10)) {
    errors.push('Enter a valid phone number, e.g. +90 5XX XXX XX XX');
  }
  if (explanation.length < 20) errors.push('Please explain why this item belongs to you (at least 20 characters)');
  if (explanation.length > 500) errors.push('Explanation must be at most 500 characters');

  // Verification answers: an object of { question: answer }.
  const answers = [];
  const raw = body.answers;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    errors.push('Please answer the verification questions');
  } else {
    for (const [question, answer] of Object.entries(raw)) {
      const q = cleanText(question).slice(0, 150);
      const a = cleanText(answer);
      if (!q || !a) continue;
      if (a.length > 500) {
        errors.push(`The answer to "${q}" is too long (max 500 characters)`);
        continue;
      }
      answers.push({ question: q, answer: a });
    }
    if (answers.length === 0) errors.push('Please answer the verification questions');
    if (answers.length > 10) errors.push('Too many answers (max 10)');
  }

  return { errors, data: { foundItemId, lostItemId, phone, explanation, answers } };
}

// Body sent by staff: { decision: "approved" | "rejected", note }
function validateReview(body) {
  const errors = [];
  const decision = cleanText(body.decision).toLowerCase();
  const note = cleanText(body.note) || null;

  if (decision !== 'approved' && decision !== 'rejected') {
    errors.push('Decision must be "approved" or "rejected"');
  }
  if (note && note.length > 255) errors.push('Note must be at most 255 characters');
  if (decision === 'rejected' && !note) errors.push('Please give a reason when rejecting a claim');

  return { errors, data: { decision, note } };
}

module.exports = { validateClaim, validateReview };