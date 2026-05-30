const express = require("express");

const router = express.Router();

/** Catalog uses local siteCatalogData; API returns empty so UI keeps static products. */
router.get("/", (_req, res) => {
  res.json({ success: true, data: [] });
});

module.exports = router;
