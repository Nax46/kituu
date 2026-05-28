const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { requireAuth } = require("../middleware/auth");
const Order = require("../models/Order");

const router = express.Router();

const generateOrderNumber = () => `OC${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

const getRazorpay = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

router.post("/create-order", requireAuth, async (req, res) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(500).json({ success: false, message: "Razorpay keys are not configured" });
    }

    const amount = Number(req.body?.amount);
    const currency = req.body?.currency || "INR";
    const items = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    if (items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart items are required" });
    }

    const receipt = `oncanvas_${Date.now()}`;
    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100),
      currency,
      receipt,
    });

    // Non-blocking draft save: checkout should still open even if DB draft insert fails.
    try {
      await Order.create({
        userId: req.user.id,
        orderNumber: generateOrderNumber(),
        items: items.map((item) => ({
          productId: String(item.id || item.productId || ""),
          name: String(item.name || ""),
          price: Number(item.price || 0),
          quantity: Number(item.qty || item.quantity || 1),
          image: String(item.image || ""),
        })),
        amount: Number(order.amount) / 100,
        totalAmount: Number(order.amount) / 100,
        status: "pending",
        paymentMethod: "online",
        paymentStatus: "pending",
        razorpayOrderId: order.id,
      });
    } catch (dbError) {
      console.error("Create order draft save failed:", dbError?.message || dbError);
    }

    return res.json({
      success: true,
      keyId: process.env.RAZORPAY_KEY_ID,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error);
    return res.status(500).json({ success: false, message: "Unable to create payment order" });
  }
});

router.post("/verify", requireAuth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const amount = Number(req.body?.amount || 0);

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment verification fields" });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "Razorpay secret is not configured" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      await Order.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id, userId: req.user.id },
        { status: "failed", paymentStatus: "failed" }
      );
      return res.status(400).json({ success: false, message: "Payment signature mismatch" });
    }

    let savedOrder = await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, userId: req.user.id },
      { status: "confirmed", paymentStatus: "paid", paymentId: razorpay_payment_id },
      { new: true }
    );

    // If draft record was missing, create paid order on verify so payment is never lost.
    if (!savedOrder) {
      savedOrder = await Order.create({
        userId: req.user.id,
        orderNumber: generateOrderNumber(),
        items: items.map((item) => ({
          productId: String(item.id || item.productId || ""),
          name: String(item.name || ""),
          price: Number(item.price || 0),
          quantity: Number(item.qty || item.quantity || 1),
          image: String(item.image || ""),
        })),
        amount,
        totalAmount: amount,
        status: "confirmed",
        paymentMethod: "online",
        paymentStatus: "paid",
        razorpayOrderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
      });
    }

    return res.json({
      success: true,
      message: "Payment verified successfully",
      data: {
        orderId: savedOrder._id,
        paymentId: savedOrder.paymentId,
      },
    });
  } catch (error) {
    console.error("Verify Razorpay payment error:", error);
    return res.status(500).json({ success: false, message: "Payment verification failed" });
  }
});

module.exports = router;
