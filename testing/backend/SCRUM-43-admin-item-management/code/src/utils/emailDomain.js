// University email domain validation.
// The allowed domain(s) come from ALLOWED_EMAIL_DOMAINS in .env
// (comma-separated, without "@"), e.g. ALLOWED_EMAIL_DOMAINS=ostimteknik.edu.tr

// Part before "@": letters, digits and . _ % + -
// It cannot start or end with a dot, or contain two dots in a row.
const LOCAL_PART_REGEX = /^[a-z0-9_%+-]+(\.[a-z0-9_%+-]+)*$/;

// Part after "@": labels like "ostimteknik", "edu", "tr" separated by dots.
const DOMAIN_REGEX = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/**
 * Reads the allowed domains from .env and cleans them up.
 * Throws if the setting is missing, so we never accept every email by mistake.
 */
function getAllowedDomains() {
  const raw = process.env.ALLOWED_EMAIL_DOMAINS || '';

  const domains = raw
    .split(',')
    .map((d) => d.trim().toLowerCase().replace(/^@/, ''))
    .filter((d) => d.length > 0);

  if (domains.length === 0) {
    throw new Error('ALLOWED_EMAIL_DOMAINS is not set in the .env file');
  }

  return domains;
}

/**
 * Removes surrounding spaces and lowercases the email.
 * Returns an empty string if the input is not text.
 */
function normalizeEmail(email) {
  if (typeof email !== 'string') return '';
  return email.trim().toLowerCase();
}

/**
 * Checks that an email has a valid format and an allowed university domain.
 * Returns { valid: true, email } with the normalized email,
 * or { valid: false, message } explaining why it was rejected.
 */
function validateUniversityEmail(email) {
  const allowedDomains = getAllowedDomains();
  const normalized = normalizeEmail(email);

  if (!normalized) {
    return { valid: false, message: 'Email is required' };
  }

  // Must match users.email VARCHAR(150) in the database.
  if (normalized.length > 150) {
    return { valid: false, message: 'Email must be at most 150 characters' };
  }

  // Must contain exactly one "@".
  const parts = normalized.split('@');
  if (parts.length !== 2) {
    return { valid: false, message: 'Email format is invalid' };
  }

  const [localPart, domain] = parts;

  if (
    localPart.length === 0 ||
    localPart.length > 64 ||
    !LOCAL_PART_REGEX.test(localPart) ||
    !DOMAIN_REGEX.test(domain)
  ) {
    return { valid: false, message: 'Email format is invalid' };
  }

  // Exact match only: "fakeostimteknik.edu.tr" or
  // "ostimteknik.edu.tr.evil.com" must not pass.
  if (!allowedDomains.includes(domain)) {
    const list = allowedDomains.map((d) => `@${d}`).join(', ');
    return {
      valid: false,
      message: `Only ${list} email addresses are allowed`,
    };
  }

  return { valid: true, email: normalized };
}

module.exports = {
  getAllowedDomains,
  normalizeEmail,
  validateUniversityEmail,
};
