const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const { requirePaymentUser } = require("../middleware/paymentAuth");
const Order = require("../models/Order");

const router = express.Router();

const generateOrderNumber = () => `OC${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

const getRazorpayErrorMessage = (error) => {
  if (!error) return "Unable to create payment order";
  return (
    error?.error?.description ||
    error?.description ||
    error?.message ||
    "Unable to create payment order"
  );
};

const getRazorpay = () => {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

router.get("/status", (_req, res) => {
  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  res.json({
    success: true,
    razorpayConfigured: Boolean(keyId && keySecret),
    jwtConfigured: Boolean(process.env.JWT_SECRET),
    keyIdPrefix: keyId ? `${keyId.slice(0, 8)}...` : null,
  });
});

router.post("/create-order", requirePaymentUser, async (req, res) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message: "Razorpay is not configured on server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET on Render.",
      });
    }

    const amount = Number(req.body?.amount);
    const currency = (req.body?.currency || "INR").toUpperCase();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    if (items.length === 0) {
      return res.status(400).json({ success: false, message: "Cart items are required" });
    }

    const amountInPaise = Math.round(amount * 100);
    if (amountInPaise < 100) {
      return res.status(400).json({
        success: false,
        message: "Minimum order amount is ₹1",
      });
    }

    // Razorpay receipt max length is 40 characters
    const receipt = `oc_${Date.now().toString(36)}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt,
    });

    try {
      await Order.create({
        userId: req.user.id,
        orderNumber: generateOrderNumber(),
        items: items.map((item) => ({
          productId: String(item.id || item.productId || ""),
          name: String(item.name || "Product"),
          price: Number(item.price || 0),
          quantity: Number(item.qty || item.quantity || 1),
          image: String(item.image || ""),
        })),
        amount: amountInPaise / 100,
        totalAmount: amountInPaise / 100,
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
      keyId: process.env.RAZORPAY_KEY_ID.trim(),
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
      },
    });
  } catch (error) {
    console.error("Create Razorpay order error:", error);
    return res.status(500).json({
      success: false,
      message: getRazorpayErrorMessage(error),
    });
  }
});

router.post("/verify", requirePaymentUser, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const amount = Number(req.body?.amount || 0);

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment verification fields" });
    }

    const secret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
    if (!secret) {
      return res.status(503).json({
        success: false,
        message: "Razorpay secret is not configured on server",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      try {
        await Order.findOneAndUpdate(
          { razorpayOrderId: razorpay_order_id, userId: req.user.id },
          { status: "failed", paymentStatus: "failed" }
        );
      } catch {
        // ignore
      }
      return res.status(400).json({ success: false, message: "Payment signature mismatch" });
    }

    let savedOrder = await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id, userId: req.user.id },
      { status: "confirmed", paymentStatus: "paid", paymentId: razorpay_payment_id },
      { new: true }
    );

    if (!savedOrder && items.length > 0 && amount > 0) {
      savedOrder = await Order.create({
        userId: req.user.id,
        orderNumber: generateOrderNumber(),
        items: items.map((item) => ({
          productId: String(item.id || item.productId || ""),
          name: String(item.name || "Product"),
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
        orderId: savedOrder?._id,
        paymentId: razorpay_payment_id,
      },
    });
  } catch (error) {
    console.error("Verify Razorpay payment error:", error);
    return res.status(500).json({ success: false, message: "Payment verification failed" });
  }
});

module.exports = router;
