// Handles HTTP requests for /api/claims.
const claimService = require('../services/claim.service');
const { validateClaim, validateReview } = require('../validators/claim.validator');

const STATUSES = ['pending', 'approved', 'rejected'];

function badRequest(res, errors) {
  return res.status(400).json({ success: false, message: errors[0], errors });
}

function readId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    res.status(400).json({ success: false, message: 'Invalid claim id' });
    return null;
  }
  return id;
}

// Student: submit a claim.
async function create(req, res) {
  const { errors, data } = validateClaim(req.body || {});
  if (errors.length > 0) return badRequest(res, errors);
  const claim = await claimService.createClaim(req.user.id, data);
  res.status(201).json({ success: true, message: 'Claim submitted', claim });
}

// Student: my claims.
async function listMine(req, res) {
  const claims = await claimService.listMyClaims(req.user.id);
  res.status(200).json({ success: true, count: claims.length, claims });
}

// Staff/admin: all claims, optionally ?status=pending
async function list(req, res) {
  const status = typeof req.query.status === 'string' ? req.query.status.trim().toLowerCase() : '';
  if (status && !STATUSES.includes(status)) {
    return badRequest(res, ['Status must be pending, approved or rejected']);
  }
  const claims = await claimService.listClaims(status || null);
  res.status(200).json({ success: true, count: claims.length, claims });
}

// Staff/admin: one claim.
async function getOne(req, res) {
  const id = readId(req, res);
  if (id === null) return;
  const claim = await claimService.getClaimForStaff(id);
  res.status(200).json({ success: true, claim });
}

// Staff/admin: approve or reject.
async function review(req, res) {
  const id = readId(req, res);
  if (id === null) return;
  const { errors, data } = validateReview(req.body || {});
  if (errors.length > 0) return badRequest(res, errors);
  const claim = await claimService.reviewClaim(id, req.user.id, data);
  res.status(200).json({ success: true, message: `Claim ${data.decision}`, claim });
}

module.exports = { create, listMine, list, getOne, review };