const jwt = require("jsonwebtoken");

const resolveUserId = (decoded) =>
  String(decoded?.id || decoded?._id || decoded?.userId || "");

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).json({ success: false, message: "Authentication required" });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: "JWT secret is not configured" });
    }

    const decoded = jwt.verify(token, secret);
    const userId = resolveUserId(decoded);
    if (!userId) {
      return res.status(401).json({ success: false, message: "Invalid authentication token" });
    }

    req.user = { id: userId, raw: decoded };
    next();
  } catch (_err) {
    return res.status(401).json({ success: false, message: "Invalid authentication token" });
  }
};

module.exports = { requireAuth };
