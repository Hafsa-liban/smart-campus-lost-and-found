// Checks the input for reporting a lost or found item.
// kind = 'lost' or 'found' (decides which field names are used).

function cleanText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// true only for a real calendar date like 2026-12-05 (rejects 2026-02-30).
function isRealDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === dateStr;
}

function validateItem(body, kind) {
  const errors = [];
  const locationKey = kind === 'lost' ? 'location_lost' : 'location_found';
  const dateKey = kind === 'lost' ? 'date_lost' : 'date_found';
  const timeKey = kind === 'lost' ? 'time_lost' : 'time_found';

  const title = cleanText(body.title);
  // Only a whole number (5) or digit text ("5") counts; true, [] or "" do not.
  const rawCategory = body.category_id;
  const categoryId =
    typeof rawCategory === 'number' ||
    (typeof rawCategory === 'string' && /^\d+$/.test(rawCategory.trim()))
      ? Number(rawCategory)
      : NaN;
  const description = cleanText(body.description) || null;
  const location = cleanText(body[locationKey]);
  const date = cleanText(body[dateKey]);
  const time = cleanText(body[timeKey]) || '00:00';
  const currentLocation = kind === 'found' ? (cleanText(body.current_location) || null) : null;

  if (title.length < 2 || title.length > 100) {
    errors.push('Item name must be between 2 and 100 characters');
  }
  if (!Number.isSafeInteger(categoryId) || categoryId < 1) {
    errors.push('Please choose a category');
  }
  if (description && description.length > 2000) {
    errors.push('Description must be at most 2000 characters');
  }
  if (location.length < 2 || location.length > 150) {
    errors.push('Location must be between 2 and 150 characters');
  }
  if (currentLocation && currentLocation.length > 150) {
    errors.push('Current location must be at most 150 characters');
  }

  let dateTime = null;
  if (!isRealDate(date)) {
    errors.push('Please enter a valid date (YYYY-MM-DD)');
  } else if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    errors.push('Please enter a valid time (HH:MM)');
  } else if (new Date(`${date}T${time}:00`) > new Date()) {
    errors.push('The date cannot be in the future');
  } else {
    dateTime = `${date} ${time}:00`;
  }

  return { errors, data: { title, categoryId, description, location, dateTime, currentLocation } };
}

module.exports = { validateItem };