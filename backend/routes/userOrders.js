const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");
const { requireUser } = require("../middleware/attachUser");
const {
  normalizeStatus,
  pushStatusHistory,
  generateTrackingId,
  formatOrderResponse,
  CANCELLABLE,
} = require("../lib/orderUtils");

const router = express.Router();

const generateOrderNumber = () => `OC${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;

async function findUserOrder(idParam, userId) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const byId = await Order.findOne({ _id: idParam, userId });
    if (byId) return byId;
  }
  return Order.findOne({
    userId,
    $or: [{ orderNumber: idParam }, { trackingId: idParam }, { orderId: idParam }],
  });
}

const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const buildShippingFromUser = (user, override = {}) => {
  const phone = override.phone || override.mobile || user?.phone || "";
  const addressLine =
    override.address || override.addressLine1 || user?.profile?.address || "";
  return {
    name: override.name || user?.name || "",
    phone,
    mobile: phone,
    address: addressLine,
    addressLine1: addressLine,
    addressLine2: override.addressLine2 || "",
    city: override.city || user?.profile?.city || "",
    state: override.state || user?.profile?.state || "",
    pincode: override.pincode || user?.profile?.pincode || "",
    landmark: override.landmark || user?.profile?.landmark || "",
  };
};

const seedOrderMeta = (order, initialStatus = "confirmed") => {
  const status = normalizeStatus(initialStatus);
  order.status = status;
  order.trackingId = order.trackingId || generateTrackingId();
  order.estimatedDelivery = order.estimatedDelivery || addDays(5);
  pushStatusHistory(order, status, "Order placed successfully");
  return order;
};

router.get("/", requireUser, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    return res.json({
      success: true,
      data: orders.map((o) => formatOrderResponse(o)),
    });
  } catch (error) {
    console.error("Fetch user orders error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch orders" });
  }
});

router.get("/:orderId", requireUser, async (req, res) => {
  try {
    const order = await findUserOrder(req.params.orderId, req.user.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.json({ success: true, data: formatOrderResponse(order) });
  } catch (error) {
    console.error("Fetch order detail error:", error);
    return res.status(500).json({ success: false, message: "Unable to fetch order" });
  }
});

router.get("/:orderId/track", requireUser, async (req, res) => {
  try {
    const order = await findUserOrder(req.params.orderId, req.user.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    const formatted = formatOrderResponse(order.toObject ? order.toObject() : order);
    return res.json({
      success: true,
      data: {
        orderNumber: formatted.orderNumber,
        trackingId: formatted.trackingId,
        carrier: formatted.carrier || "OnCanvas Delivery",
        status: formatted.status,
        timeline: formatted.timeline,
        statusHistory: formatted.statusHistory || [],
        estimatedDelivery: formatted.estimatedDelivery,
      },
    });
  } catch (error) {
    console.error("Track order error:", error);
    return res.status(500).json({ success: false, message: "Unable to load tracking" });
  }
});

router.post("/:orderId/cancel", requireUser, async (req, res) => {
  try {
    const order = await findUserOrder(req.params.orderId, req.user.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const status = normalizeStatus(order.status);
    if (!CANCELLABLE.has(status)) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled",
      });
    }

    const reason = String(req.body?.reason || "").trim().slice(0, 200);
    if (reason.length < 5) {
      return res.status(400).json({
        success: false,
        message: "Please select or describe a reason for cancellation",
      });
    }
    order.status = "cancelled";
    order.cancelledAt = new Date();
    order.cancelReason = reason;
    pushStatusHistory(order, "cancelled", reason);
    await order.save();

    return res.json({
      success: true,
      message: "Order cancelled successfully",
      data: formatOrderResponse(order),
    });
  } catch (error) {
    console.error("Cancel order error:", error);
    return res.status(500).json({ success: false, message: "Unable to cancel order" });
  }
});

router.post("/", requireUser, async (req, res) => {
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

    const user = await User.findById(req.user.id);
    const initialStatus = paymentMethod === "cod" ? "confirmed" : "confirmed";

    const order = new Order({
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
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      razorpayOrderId,
      paymentId: razorpayPaymentId,
      shippingAddress: buildShippingFromUser(user, req.body?.shippingAddress),
    });

    seedOrderMeta(order, initialStatus);
    await order.save();

    return res.status(201).json({
      success: true,
      data: formatOrderResponse(order),
      message: "Order placed successfully",
    });
  } catch (error) {
    console.error("Create user order error:", error);
    return res.status(500).json({ success: false, message: "Unable to place order" });
  }
});

module.exports = router;
