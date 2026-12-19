// Checks the input for the admin routes.

const STATUSES = {
  lost: ['open', 'found', 'closed'],
  found: ['unclaimed', 'claimed', 'returned'],
};

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// ?status=a&status=b arrives as an array. Refuse it instead of silently
// ignoring the filter (which would show every item).
function checkOnce(query, names, errors) {
  for (const name of names) {
    if (Array.isArray(query[name]) || (query[name] !== undefined && typeof query[name] !== 'string')) {
      errors.push(`The ${name} filter can only be given once`);
    }
  }
}

// ?status=...&keyword=... on the item lists (both optional).
function validateListFilters(query, kind) {
  const errors = [];
  checkOnce(query, ['status', 'keyword'], errors);
  const status = cleanText(query.status).toLowerCase();
  const keyword = cleanText(query.keyword);

  if (status && !STATUSES[kind].includes(status)) {
    errors.push(`Status must be one of: ${STATUSES[kind].join(', ')}`);
  }
  if (keyword.length > 100) errors.push('Keyword must be at most 100 characters');

  return { errors, filters: { status: status || null, keyword } };
}

// ?keyword=... on the user list (optional).
function validateKeyword(query) {
  const errors = [];
  checkOnce(query, ['keyword'], errors);
  const keyword = cleanText(query.keyword);
  if (keyword.length > 100) errors.push('Keyword must be at most 100 characters');
  return { errors, keyword };
}

// Body of PATCH .../status: { status: "closed" }
function validateStatusChange(body, kind) {
  const errors = [];
  const status = cleanText(body.status).toLowerCase();
  if (!STATUSES[kind].includes(status)) {
    errors.push(`Status must be one of: ${STATUSES[kind].join(', ')}`);
  }
  return { errors, status };
}

// Body of POST .../block: { reason: "Posted fake items" }
function validateBlock(body) {
  const errors = [];
  const reason = cleanText(body.reason);
  if (reason.length < 3) errors.push('Please give a reason for blocking (at least 3 characters)');
  if (reason.length > 255) errors.push('Reason must be at most 255 characters');
  return { errors, reason };
}

// :id in the address.
function parseId(value) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

module.exports = {
  validateListFilters,
  validateKeyword,
  validateStatusChange,
  validateBlock,
  parseId,
};