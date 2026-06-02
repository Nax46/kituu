const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || process.env.JWT_KEY || "canvas_aryan_art_secret_2024_secure";

const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "Admin authorization required" });
  }

  try {
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.type !== "admin-panel" || decoded.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access denied" });
    }
    req.admin = decoded;
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired admin session" });
  }
};

module.exports = { verifyAdmin, JWT_SECRET };
