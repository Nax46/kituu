/**
 * Legacy Express backend (MongoDB + auth email alerts).
 * Primary API lives in /server (TypeScript). Use: npm run server:dev
 *
 * --- Render deployment (commented until setup) ---
 * 1. Create a Web Service on Render, root directory: backend
 * 2. Build: npm install
 * 3. Start: node server.js
 * 4. Set env: MONGODB_URI, PORT, JWT_SECRET, EMAIL_USER, EMAIL_PASS
 * 5. In frontend .env set: VITE_API_URL=https://your-service.onrender.com/api
 */

const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    // Uncomment when Render frontend is ready:
    // process.env.CLIENT_URL,
  ].filter(Boolean),
  credentials: true,
}));

app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("MongoDB error:", err.message));
} else {
  console.warn("MONGODB_URI not set. Auth routes may fail until configured.");
}

app.use("/api/auth", require("./routes/auth"));

// Render: bind to 0.0.0.0 in production
app.listen(PORT, () => {
  console.log(`Legacy backend running on port ${PORT}`);
});
