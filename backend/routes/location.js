const express = require("express");
const {
  lookupPincode,
  searchLocations,
  validateAddressForDelivery,
} = require("../services/indiaAddressService");

const router = express.Router();

router.get("/pincode/:pincode", async (req, res) => {
  try {
    const lookup = await lookupPincode(req.params.pincode);
    if (!lookup) {
      return res.status(404).json({ success: false, message: "Invalid pincode" });
    }
    return res.json({ success: true, data: lookup });
  } catch (error) {
    console.error("[location] pincode lookup error:", error);
    const message = error instanceof Error ? error.message : "Lookup failed";
    return res.status(500).json({ success: false, message });
  }
});

router.get("/search", async (req, res) => {
  try {
    const q = String(req.query.q || "");
    const results = await searchLocations(q);
    return res.json({ success: true, data: results });
  } catch (error) {
    console.error("[location] search error:", error);
    const message = error instanceof Error ? error.message : "Search failed";
    return res.status(500).json({ success: false, message });
  }
});

router.post("/validate-delivery", async (req, res) => {
  try {
    const pincode = String(req.body.pincode || "");
    const result = await validateAddressForDelivery({ pincode });
    if (!result.valid) {
      return res.status(400).json({
        success: false,
        message: result.message,
        data: result.lookup,
      });
    }
    return res.json({
      success: true,
      data: result.lookup,
      message: "Delivery available",
    });
  } catch (error) {
    console.error("[location] validate-delivery error:", error);
    const message = error instanceof Error ? error.message : "Validation failed";
    return res.status(500).json({ success: false, message });
  }
});

module.exports = router;
