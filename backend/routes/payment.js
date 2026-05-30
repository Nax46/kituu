const express = require("express");
const crypto = require("crypto");
const Razorpay = require("razorpay");
const mongoose = require("mongoose");
const { resolvePaymentUserId, attachPaymentUser } = require("../middleware/paymentAuth");
const Order = require("../models/Order");
const User = require("../models/User");
const { pushStatusHistory, generateTrackingId, normalizeStatus } = require("../lib/orderUtils");

const router = express.Router();

const generateOrderNumber = () => `OC${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

const getRazorpayKeys = () => ({
  keyId: (process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY || "").trim(),
  keySecret: (process.env.RAZORPAY_KEY_SECRET || process.env.RAZORPAY_SECRET || "").trim(),
});

const getRazorpayErrorMessage = (error) => {
  if (!error) return "Unable to create payment order";
  const msg =
    error?.error?.description ||
    error?.description ||
    error?.message ||
    "Unable to create payment order";

  if (/authentication failed/i.test(msg)) {
    return "Razorpay keys are invalid. On Render, set matching RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET from the same Razorpay account.";
  }
  return msg;
};

const getRazorpay = () => {
  const { keyId, keySecret } = getRazorpayKeys();
  if (!keyId || !keySecret) return null;
  return new Razorpay({ key_id: keyId, key_secret: keySecret });
};

const mapItems = (items) =>
  items.map((item) => ({
    productId: String(item.id || item.productId || ""),
    name: String(item.name || "Product"),
    price: Number(item.price || 0),
    quantity: Number(item.qty || item.quantity || 1),
    image: String(item.image || ""),
  }));

const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const applyOrderTracking = (order, status = "confirmed") => {
  const normalized = normalizeStatus(status);
  order.status = normalized;
  order.trackingId = order.trackingId || generateTrackingId();
  order.estimatedDelivery = order.estimatedDelivery || addDays(5);
  if (!order.statusHistory?.length) {
    pushStatusHistory(order, normalized, "Order placed successfully");
  }
};

router.get("/status", (_req, res) => {
  const { keyId, keySecret } = getRazorpayKeys();
  res.json({
    success: true,
    razorpayConfigured: Boolean(keyId && keySecret),
    jwtConfigured: Boolean(process.env.JWT_SECRET || process.env.JWT_KEY),
    mongoConnected: mongoose.connection.readyState === 1,
    keyIdPrefix: keyId ? `${keyId.slice(0, 12)}...` : null,
  });
});

/** Create Razorpay order — no strict auth (checkout must open even if JWT/Mongo flaky). */
router.post("/create-order", attachPaymentUser, async (req, res) => {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({
        success: false,
        message:
          "Razorpay not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Render environment variables.",
      });
    }

    const amount = Number(req.body?.amount);
    const currency = (req.body?.currency || "INR").toUpperCase();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];

    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    // Frontend may send paise (e.g. orderTotal * 100) without cart items
    const amountInPaise =
      items.length === 0 && amount >= 100 ? Math.round(amount) : Math.round(amount * 100);
    if (amountInPaise < 100) {
      return res.status(400).json({ success: false, message: "Minimum order amount is ₹1" });
    }

    const receipt = `oc_${Date.now().toString(36)}`.slice(0, 40);

    const order = await razorpay.orders.create({
      amount: amountInPaise,
      currency,
      receipt,
    });

    const userId = req.user?.id || resolvePaymentUserId(req);
    if (userId && mongoose.connection.readyState === 1) {
      try {
        const draft = new Order({
          userId,
          orderNumber: generateOrderNumber(),
          items: mapItems(items),
          amount: amountInPaise / 100,
          totalAmount: amountInPaise / 100,
          status: "pending",
          paymentMethod: "online",
          paymentStatus: "pending",
          razorpayOrderId: order.id,
        });
        pushStatusHistory(draft, "pending", "Awaiting payment");
        await draft.save();
      } catch (dbError) {
        console.error("Draft order save skipped:", dbError?.message || dbError);
      }
    }

    const { keyId } = getRazorpayKeys();
    return res.json({
      success: true,
      keyId,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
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

/** Verify payment signature and save order. */
router.post("/verify", attachPaymentUser, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body || {};
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    const amount = Number(req.body?.amount || 0);

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing payment verification fields" });
    }

    const { keySecret } = getRazorpayKeys();
    if (!keySecret) {
      return res.status(503).json({ success: false, message: "Razorpay secret not configured on server" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment signature mismatch" });
    }

    const userId = req.user?.id || resolvePaymentUserId(req);

    if (userId && mongoose.connection.readyState === 1) {
      const user = await User.findById(userId);
      const shippingAddress = {
        name: user?.name || "",
        phone: user?.phone || "",
        address: user?.profile?.address || "",
        city: user?.profile?.city || "",
        state: user?.profile?.state || "",
        pincode: user?.profile?.pincode || "",
        landmark: user?.profile?.landmark || "",
      };

      let savedOrder = await Order.findOne({ razorpayOrderId: razorpay_order_id });

      if (savedOrder) {
        savedOrder.userId = userId;
        savedOrder.paymentStatus = "paid";
        savedOrder.paymentId = razorpay_payment_id;
        savedOrder.shippingAddress = shippingAddress;
        applyOrderTracking(savedOrder, "confirmed");
        await savedOrder.save();
      } else if (items.length > 0 && amount > 0) {
        savedOrder = new Order({
          userId,
          orderNumber: generateOrderNumber(),
          items: mapItems(items),
          amount,
          totalAmount: amount,
          paymentMethod: "online",
          paymentStatus: "paid",
          razorpayOrderId: razorpay_order_id,
          paymentId: razorpay_payment_id,
          shippingAddress,
        });
        applyOrderTracking(savedOrder, "confirmed");
        await savedOrder.save();
      }

      return res.json({
        success: true,
        message: "Payment verified successfully",
        data: { orderId: savedOrder?._id, paymentId: razorpay_payment_id },
      });
    }

    return res.json({
      success: true,
      message: "Payment verified successfully",
      data: { paymentId: razorpay_payment_id },
    });
  } catch (error) {
    console.error("Verify Razorpay payment error:", error);
    return res.status(500).json({ success: false, message: "Payment verification failed" });
  }
});

/** Alias used by checkout UI (same handler as /verify) */
router.post("/verify-payment", attachPaymentUser, (req, res, next) => {
  req.url = "/verify";
  router(req, res, next);
});

module.exports = router;
