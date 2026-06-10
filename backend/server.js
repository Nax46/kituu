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
const nodemailer = require("nodemailer");
const path = require("path");
const fs = require("fs");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 10000;

app.use(
  cors({
    origin: [
      "https://www.oncanvas.in",
      "https://oncanvas.in",
      "http://localhost:5173",
      "http://127.0.0.1:5173",
    ],
    credentials: true,
  })
);

app.use(express.json());

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use("/uploads", express.static(uploadsDir));

// Email Validation Regex
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mail Setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

app.get("/health", (_req, res) => {
  res.json({ success: true, status: "ok" });
});

// API Route for Admin Email Notification
app.post("/send-user-details", async (req, res) => {
  const { name, email, phone } = req.body;

  // Empty Field Validation
  if (!name || !email || !phone) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  // Email Validation
  if (!emailRegex.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Invalid Email",
    });
  }

  try {
    // Send Email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      // Admin Email
      to: process.env.EMAIL_USER,
      subject: "New User Registered",
      html: `
        <div style="font-family: Arial; padding:20px;">
          <h2 style="color:blue;">
            New Website User
          </h2>
          <hr>
          <p><b>Name:</b> ${name}</p>
          <p><b>Email:</b> ${email}</p>
          <p><b>Phone:</b> ${phone}</p>
        </div>
      `,
    });

    res.json({
      success: true,
      message: "Mail Sent Successfully",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Mail Failed",
    });
  }
});

if (process.env.MONGODB_URI) {
  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch((err) => console.log("MongoDB error:", err.message));
} else {
  console.warn("MONGODB_URI not set. Auth routes may fail until configured.");
}

const authRoutes = require("./routes/auth");
const paymentRoutes = require("./routes/payment");
const userOrdersRoutes = require("./routes/userOrders");
const ordersRoutes = require("./routes/orders");
const addressRoutes = require("./routes/addresses");
const locationRoutes = require("./routes/location");
const notificationRoutes = require("./routes/notifications");
const productRoutes = require("./routes/products");
const adminRoutes = require("./routes/admin");
const locationRoutes = require("./routes/location");

app.use("/api/auth", authRoutes);
app.use("/auth", authRoutes);

app.use("/api/payment", paymentRoutes);
app.use("/payment", paymentRoutes);

app.use("/api/user-orders", userOrdersRoutes);
app.use("/user-orders", userOrdersRoutes);

app.use("/api/orders", ordersRoutes);
app.use("/orders", ordersRoutes);

app.use("/api/address", addressRoutes);
app.use("/address", addressRoutes);

app.use("/api/location", locationRoutes);
app.use("/location", locationRoutes);

app.use("/api/notifications", notificationRoutes);
app.use("/notifications", notificationRoutes);

app.use("/api/products", productRoutes);
app.use("/products", productRoutes);

app.use("/api/admin", adminRoutes);
app.use("/admin", adminRoutes);

app.use("/api/location", locationRoutes);
app.use("/location", locationRoutes);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on port ${PORT}`);
  const { keyId, keySecret } = {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
  };
  console.log(`Razorpay: ${keyId && keySecret ? "configured" : "NOT configured"}`);
  console.log(`JWT: ${process.env.JWT_SECRET ? "configured" : "NOT configured"}`);
  const adminConfigured = Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD);
  console.log(
    `Admin panel: ${adminConfigured ? "configured" : "NOT configured — set ADMIN_EMAIL + ADMIN_PASSWORD on Render"}`
  );
});
