const express = require("express");
const Order = require("../models/Order");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const generateOrderNumber = () => `OC${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

router.get("/", requireAuth, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error("Fetch user orders error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch orders" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  try {
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const paymentMethod = req.body?.paymentMethod === "cod" ? "cod" : "online";
    const razorpayOrderId = String(req.body?.razorpayOrderId || `manual_${Date.now()}`);
    const razorpayPaymentId = String(req.body?.razorpayPaymentId || "");

    if (!items.length) {
      return res.status(400).json({ success: false, message: "Order items are required" });
    }

    const totalAmount = items.reduce((sum, item) => {
      const price = Number(item?.price || 0);
      const quantity = Number(item?.quantity || item?.qty || 1);
      return sum + price * quantity;
    }, 0);

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid order amount" });
    }

    const created = await Order.create({
      userId: req.user.id,
      orderNumber: generateOrderNumber(),
      items: items.map((item) => ({
        productId: String(item?.productId || item?.id || ""),
        name: String(item?.name || ""),
        price: Number(item?.price || 0),
        quantity: Number(item?.quantity || item?.qty || 1),
        image: String(item?.image || ""),
      })),
      amount: totalAmount,
      totalAmount,
      status: paymentMethod === "cod" ? "confirmed" : "pending",
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      razorpayOrderId,
      paymentId: razorpayPaymentId,
    });

    return res.status(201).json({ success: true, data: created, message: "Order placed successfully" });
  } catch (error) {
    console.error("Create user order error:", error);
    return res.status(500).json({ success: false, message: "Unable to place order" });
  }
});

module.exports = router;
