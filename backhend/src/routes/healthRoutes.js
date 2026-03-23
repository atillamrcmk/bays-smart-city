// Exposes health endpoint for quick system checks.
const express = require("express");

const router = express.Router();

router.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "BAYS API is healthy",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
