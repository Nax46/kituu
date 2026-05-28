const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const resolveUserIdFromToken = (decoded) =>
  String(decoded?.id || decoded?._id || decoded?.userId || "");

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(String(id));

/** Resolve user id from JWT or request body (no DB call — avoids 500 when Mongo is down). */
const resolvePaymentUserId = (req) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : "";
  const secret = process.env.JWT_SECRET || process.env.JWT_KEY;

  if (token && token !== "undefined" && token !== "local_token" && secret) {
    try {
      const decoded = jwt.verify(token, secret);
      const userId = resolveUserIdFromToken(decoded);
      if (userId && isValidObjectId(userId)) return userId;
    } catch {
      // fall through
    }
  }

  const userId = String(req.body?.userId || "").trim();
  if (userId && isValidObjectId(userId)) return userId;

  return null;
};

const attachPaymentUser = (req, res, next) => {
  const userId = resolvePaymentUserId(req);
  if (userId) req.user = { id: userId };
  next();
};

module.exports = { resolvePaymentUserId, attachPaymentUser };
