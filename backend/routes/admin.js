const express = require("express");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const User = require("../models/User");
const { verifyAdmin, JWT_SECRET } = require("../middleware/verifyAdmin");
const { pushStatusHistory, normalizeStatus } = require("../lib/orderUtils");

const router = express.Router();

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "refunded",
];

const dbReady = () => mongoose.connection.readyState === 1;

const handleAdminLogin = (req, res) => {
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "";

  if (!adminEmail || !adminPassword) {
    return res.status(503).json({
      success: false,
      message:
        "Admin login is not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD on Render, then redeploy.",
    });
  }

  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (email !== adminEmail || password !== adminPassword) {
    return res.status(401).json({ success: false, message: "Invalid admin credentials" });
  }

  const token = jwt.sign(
    { id: "admin", role: "admin", type: "admin-panel", email: adminEmail },
    JWT_SECRET,
    { expiresIn: "12h" }
  );

  return res.json({
    success: true,
    message: "Admin login successful",
    data: { token, admin: { email: adminEmail, role: "admin" } },
  });
};

async function findOrderByParam(idParam) {
  if (mongoose.Types.ObjectId.isValid(idParam)) {
    const byId = await Order.findById(idParam).populate("userId", "name email phone");
    if (byId) return byId;
  }
  return Order.findOne({
    $or: [{ orderNumber: idParam }, { trackingId: idParam }],
  }).populate("userId", "name email phone");
}

router.get("/health", (_req, res) => {
  const dbConnected = dbReady();
  if (!dbConnected) {
    return res.status(503).json({
      success: false,
      dbConnected: false,
      message: "Database unavailable. Check MONGODB_URI on Render.",
    });
  }
  return res.json({ success: true, dbConnected: true });
});

router.post("/login", handleAdminLogin);
router.post("/auth/login", handleAdminLogin);

router.get("/auth/me", verifyAdmin, (req, res) => {
  res.json({
    success: true,
    data: { email: req.admin.email, role: "admin" },
  });
});

router.use(verifyAdmin);

router.get("/dashboard/stats", async (_req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable", dbConnected: false });
    }

    const orders = await Order.find().select("status totalAmount paymentStatus").lean();
    const revenue = orders
      .filter((o) => o.paymentStatus === "paid")
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const users = await User.countDocuments();

    return res.json({
      success: true,
      dbConnected: true,
      data: {
        totalOrders: orders.length,
        revenue,
        pendingOrders: orders.filter((o) => o.status === "pending").length,
        processingOrders: orders.filter((o) =>
          ["processing", "confirmed", "packed"].includes(o.status)
        ).length,
        shippedOrders: orders.filter((o) => ["shipped", "out_for_delivery"].includes(o.status)).length,
        deliveredOrders: orders.filter((o) => o.status === "delivered").length,
        cancelledOrders: orders.filter((o) => o.status === "cancelled").length,
        totalUsers: users,
        totalProducts: 0,
        customDesignRequests: 0,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return res.status(500).json({ success: false, message: "Unable to load stats", dbConnected: false });
  }
});

router.get("/orders", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }

    const status = req.query.status;
    const q = String(req.query.q || "").trim();
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (q) {
      filter.$or = [
        { orderNumber: new RegExp(q, "i") },
        { trackingId: new RegExp(q, "i") },
        { "shippingAddress.name": new RegExp(q, "i") },
        { "shippingAddress.phone": new RegExp(q, "i") },
      ];
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(300)
      .populate("userId", "name email phone");

    return res.json({ success: true, data: orders });
  } catch (error) {
    console.error("Admin orders error:", error);
    return res.status(500).json({ success: false, message: "Unable to load orders" });
  }
});

router.get("/orders/:id", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }
    const order = await findOrderByParam(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    return res.json({ success: true, data: order });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load order" });
  }
});

router.patch("/orders/:id/status", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }

    const { status } = req.body;
    if (!status || !ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    const order = await findOrderByParam(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.status = normalizeStatus(status);
    if (status === "refunded") order.paymentStatus = "failed";
    pushStatusHistory(order, order.status, "Updated by admin");
    await order.save();

    return res.json({ success: true, data: order, message: "Status updated" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to update status" });
  }
});

router.patch("/orders/:id/cancel", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }

    const order = await findOrderByParam(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const reason = String(req.body?.cancellationReason || "Cancelled by admin").trim().slice(0, 200);
    order.status = "cancelled";
    order.cancelledAt = new Date();
    order.cancelReason = reason;
    pushStatusHistory(order, "cancelled", reason);
    await order.save();

    return res.json({ success: true, data: order, message: "Order cancelled" });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to cancel order" });
  }
});

router.get("/users", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }

    const q = String(req.query.q || "").trim();
    const filter = {};
    if (q) {
      filter.$or = [
        { name: new RegExp(q, "i") },
        { email: new RegExp(q, "i") },
        { phone: new RegExp(q, "i") },
      ];
    }

    const users = await User.find(filter).select("-password").sort({ createdAt: -1 }).limit(500).lean();
    const userIds = users.map((u) => u._id);
    const orderCounts = await Order.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]);
    const countMap = new Map(orderCounts.map((r) => [String(r._id), r.count]));

    const enriched = users.map((u) => ({
      ...u,
      mobileNumber: u.phone,
      ordersCount: countMap.get(String(u._id)) || 0,
    }));

    return res.json({ success: true, data: enriched });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load users" });
  }
});

router.get("/users/:id", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    const orders = await Order.find({ userId: user._id }).sort({ createdAt: -1 }).limit(50);
    return res.json({
      success: true,
      data: { user: { ...user.toObject(), mobileNumber: user.phone }, orders },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load user" });
  }
});

/** Stubs — full product CMS needs server/ deployment or future port */
router.get("/products", (_req, res) => res.json({ success: true, data: [] }));
router.get("/products/:id", (_req, res) => res.status(404).json({ success: false, message: "Product not found" }));
router.post("/products", (_req, res) =>
  res.status(501).json({ success: false, message: "Product management coming soon" })
);
router.put("/products/:id", (_req, res) =>
  res.status(501).json({ success: false, message: "Product management coming soon" })
);
router.patch("/products/:id/status", (_req, res) =>
  res.status(501).json({ success: false, message: "Product management coming soon" })
);
router.delete("/products/:id", (_req, res) =>
  res.status(501).json({ success: false, message: "Product management coming soon" })
);
router.post("/products/upload", (_req, res) =>
  res.status(501).json({ success: false, message: "Image upload coming soon" })
);

router.get("/custom-designs", (_req, res) => res.json({ success: true, data: [] }));
router.patch("/custom-designs/:id/status", (_req, res) =>
  res.status(501).json({ success: false, message: "Custom designs coming soon" })
);

router.get("/analytics", async (_req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }
    const orders = await Order.find().select("status totalAmount createdAt paymentStatus").lean();
    return res.json({
      success: true,
      data: {
        totalOrders: orders.length,
        totalRevenue: orders
          .filter((o) => o.paymentStatus === "paid")
          .reduce((s, o) => s + Number(o.totalAmount || 0), 0),
        byStatus: ORDER_STATUSES.reduce((acc, st) => {
          acc[st] = orders.filter((o) => o.status === st).length;
          return acc;
        }, {}),
      },
    });
  } catch {
    return res.status(500).json({ success: false, message: "Unable to load analytics" });
  }
});

router.get("/settings", (_req, res) =>
  res.json({
    success: true,
    data: {
      storeName: "OnCanvas",
      contactNumber: "",
      email: process.env.ADMIN_EMAIL || "",
      shippingCharges: 99,
      freeShippingThreshold: 999,
      gstPercent: 0,
      socialLinks: {},
    },
  })
);
router.put("/settings", (req, res) =>
  res.json({ success: true, data: req.body, message: "Settings saved (stub)" })
);

router.get("/notifications", (_req, res) =>
  res.json({ success: true, data: { notifications: [], unreadCount: 0 } })
);
router.patch("/notifications/:id/read", (_req, res) => res.json({ success: true }));
router.patch("/notifications/read-all", (_req, res) => res.json({ success: true }));

module.exports = router;
