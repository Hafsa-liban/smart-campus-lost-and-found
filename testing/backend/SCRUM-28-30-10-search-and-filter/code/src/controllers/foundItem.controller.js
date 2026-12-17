// Handles HTTP requests for /api/found-items.
const foundItemService = require('../services/foundItem.service');
const { validateItem } = require('../validators/item.validator');

async function create(req, res) {
  const { errors, data } = validateItem(req.body || {}, 'found');
  if (errors.length > 0) {
    return res.status(400).json({ success: false, message: errors[0], errors });
  }
  const item = await foundItemService.createFoundItem(req.user.id, data);
  res.status(201).json({ success: true, message: 'Found item reported', item });
}

async function listMine(req, res) {
  const items = await foundItemService.listMyFoundItems(req.user.id);
  res.status(200).json({ success: true, items });
}

async function getOne(req, res) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ success: false, message: 'Invalid item id' });
  }
  const item = await foundItemService.getFoundItemById(id);
  res.status(200).json({ success: true, item });
}

module.exports = { create, listMine, getOne };