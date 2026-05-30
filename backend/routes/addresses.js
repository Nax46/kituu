const express = require("express");
const mongoose = require("mongoose");
const Address = require("../models/Address");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const addresses = await Address.find({ userId: req.user.id }).sort({ isDefault: -1, updatedAt: -1 });
    return res.json({ success: true, data: addresses });
  } catch (error) {
    console.error("Fetch addresses error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch addresses" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { label, name, phone, addressLine1, addressLine2, city, state, pincode, landmark, isDefault } =
      req.body;

    if (!name?.trim() || !phone?.trim() || !addressLine1?.trim() || !city?.trim() || !pincode?.trim()) {
      return res.status(400).json({ success: false, message: "Missing required address fields" });
    }

    if (isDefault) {
      await Address.updateMany({ userId }, { $set: { isDefault: false } });
    }

    const count = await Address.countDocuments({ userId });
    const address = await Address.create({
      userId,
      label: label?.trim() || "Home",
      name: name.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2?.trim() || "",
      city: city.trim(),
      state: state?.trim() || "",
      pincode: String(pincode).replace(/\D/g, "").slice(0, 6),
      landmark: landmark?.trim() || "",
      isDefault: Boolean(isDefault) || count === 0,
    });

    return res.status(201).json({ success: true, data: address });
  } catch (error) {
    console.error("Create address error:", error);
    return res.status(500).json({ success: false, message: "Unable to save address" });
  }
});

router.put("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid address id" });
    }

    const address = await Address.findOne({ _id: req.params.id, userId });
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    const fields = [
      "label",
      "name",
      "phone",
      "addressLine1",
      "addressLine2",
      "city",
      "state",
      "pincode",
      "landmark",
      "isDefault",
    ];
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        address[field] = req.body[field];
      }
    }

    if (req.body.isDefault) {
      await Address.updateMany({ userId, _id: { $ne: address._id } }, { $set: { isDefault: false } });
      address.isDefault = true;
    }

    if (address.pincode) {
      address.pincode = String(address.pincode).replace(/\D/g, "").slice(0, 6);
    }

    await address.save();
    return res.json({ success: true, data: address });
  } catch (error) {
    console.error("Update address error:", error);
    return res.status(500).json({ success: false, message: "Unable to update address" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid address id" });
    }

    const address = await Address.findOneAndDelete({ _id: req.params.id, userId });
    if (!address) {
      return res.status(404).json({ success: false, message: "Address not found" });
    }

    if (address.isDefault) {
      const next = await Address.findOne({ userId }).sort({ updatedAt: -1 });
      if (next) {
        next.isDefault = true;
        await next.save();
      }
    }

    return res.json({ success: true, message: "Address deleted" });
  } catch (error) {
    console.error("Delete address error:", error);
    return res.status(500).json({ success: false, message: "Unable to delete address" });
  }
});

module.exports = router;
