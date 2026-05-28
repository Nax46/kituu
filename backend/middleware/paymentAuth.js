const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const resolveUserIdFromToken = (decoded) =>
  String(decoded?.id || decoded?._id || decoded?.userId || "");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(String(id));

/**
 * Accepts JWT Bearer token OR (for legacy sessions) a valid MongoDB userId in body.
 */
const requirePaymentUser = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : "";
    const secret = process.env.JWT_SECRET;

    if (token && token !== "undefined" && token !== "local_token" && secret) {
      try {
        const decoded = jwt.verify(token, secret);
        const userId = resolveUserIdFromToken(decoded);
        if (userId) {
          req.user = { id: userId };
          return next();
        }
      } catch {
        // Fall through to userId lookup
      }
    }

    const userId = String(req.body?.userId || "").trim();
    if (userId && isValidObjectId(userId)) {
      const user = await User.findById(userId).select("_id");
      if (user) {
        req.user = { id: String(user._id) };
        return next();
      }
    }

    if (!secret) {
      return res.status(503).json({
        success: false,
        message: "Server auth is not configured (JWT_SECRET missing on backend)",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Please log out and log in again to continue payment",
    });
  } catch (error) {
    console.error("Payment auth error:", error);
    return res.status(500).json({ success: false, message: "Authentication check failed" });
  }
};

module.exports = { requirePaymentUser };
