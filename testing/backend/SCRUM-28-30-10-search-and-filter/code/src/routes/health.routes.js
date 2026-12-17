// GET /api/health – a simple check that the server is running.
const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Smart Campus Lost & Found API is running',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
