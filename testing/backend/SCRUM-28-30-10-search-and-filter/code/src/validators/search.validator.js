// Checks the search filters from the URL (?keyword=...&category_id=...).
// Every filter is optional.

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// true only for a real calendar date like 2026-12-05 (rejects 2026-02-30).
function isRealDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dateStr;
}

const FILTERS = ['keyword', 'location', 'category_id', 'date_from', 'date_to'];

function validateSearch(query) {
  const errors = [];

  // ?keyword=a&keyword=b arrives as an array; say so instead of ignoring the filter.
  if (FILTERS.some((key) => query[key] !== undefined && typeof query[key] !== 'string')) {
    errors.push('Each filter can only be given once');
    return { errors, filters: {} };
  }

  const keyword = cleanText(query.keyword);
  const location = cleanText(query.location);
  const categoryRaw = cleanText(query.category_id);
  const dateFrom = cleanText(query.date_from);
  const dateTo = cleanText(query.date_to);

  if (keyword.length > 100) errors.push('Keyword must be at most 100 characters');
  if (location.length > 150) errors.push('Location must be at most 150 characters');

  let categoryId = null;
  if (categoryRaw) {
    // Digits only: "1e0", "0x2", "1.5" and huge numbers are not category ids.
    categoryId = /^\d+$/.test(categoryRaw) ? Number(categoryRaw) : NaN;
    if (!Number.isSafeInteger(categoryId) || categoryId < 1) errors.push('Invalid category');
  }

  const fromOk = !dateFrom || isRealDate(dateFrom);
  const toOk = !dateTo || isRealDate(dateTo);
  if (!fromOk) errors.push('date_from must be a valid date (YYYY-MM-DD)');
  if (!toOk) errors.push('date_to must be a valid date (YYYY-MM-DD)');
  if (dateFrom && dateTo && fromOk && toOk && dateFrom > dateTo) {
    errors.push('date_from must be before date_to');
  }

  return { errors, filters: { keyword, categoryId, location, dateFrom, dateTo } };
}

module.exports = { validateSearch };