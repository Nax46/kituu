const express = require("express");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (_req, res) => {
  return res.json({ success: true, data: [], unreadCount: 0 });
});

router.put("/read/:id", requireAuth, async (_req, res) => {
  return res.json({ success: true });
});

router.put("/read-all", requireAuth, async (_req, res) => {
  return res.json({ success: true });
});

module.exports = router;
