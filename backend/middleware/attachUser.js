const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const resolveUserIdFromToken = (decoded) =>
  String(decoded?.id || decoded?._id || decoded?.userId || "");

const resolveUserId = (req) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : "";
  const secret = process.env.JWT_SECRET || process.env.JWT_KEY;

  if (token && token !== "undefined" && token !== "local_token" && secret) {
    try {
      const decoded = jwt.verify(token, secret);
      const userId = resolveUserIdFromToken(decoded);
      if (userId && mongoose.Types.ObjectId.isValid(userId)) return userId;
    } catch {
      // fall through
    }
  }

  const fromBody = String(req.body?.userId || req.query?.userId || "").trim();
  if (fromBody && mongoose.Types.ObjectId.isValid(fromBody)) return fromBody;

  return null;
};

const requireUser = (req, res, next) => {
  const userId = resolveUserId(req);
  if (!userId) {
    return res.status(401).json({
      success: false,
      message: "Please log in to continue",
    });
  }
  req.user = { id: userId };
  next();
};

module.exports = { requireUser, resolveUserId };
