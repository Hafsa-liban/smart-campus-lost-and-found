// Handles HTTP requests for /api/search.
const searchService = require('../services/search.service');
const { validateSearch } = require('../validators/search.validator');

function badRequest(res, errors) {
  return res.status(400).json({ success: false, message: errors[0], errors });
}

async function searchLost(req, res) {
  const { errors, filters } = validateSearch(req.query || {});
  if (errors.length > 0) return badRequest(res, errors);
  const items = await searchService.searchLost(filters);
  res.status(200).json({ success: true, count: items.length, items });
}

async function searchFound(req, res) {
  const { errors, filters } = validateSearch(req.query || {});
  if (errors.length > 0) return badRequest(res, errors);
  const items = await searchService.searchFound(filters);
  res.status(200).json({ success: true, count: items.length, items });
}

async function searchAll(req, res) {
  const { errors, filters } = validateSearch(req.query || {});
  if (errors.length > 0) return badRequest(res, errors);
  const { lost, found } = await searchService.searchAll(filters);
  res.status(200).json({
    success: true,
    count: lost.length + found.length,
    lost,
    found,
  });
}

module.exports = { searchLost, searchFound, searchAll };