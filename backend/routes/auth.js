const express = require("express");
const router = express.Router();

const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");

const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");


// Mail Setup
const transporter = nodemailer.createTransport({

  service: "gmail",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

});

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT secret is not configured");
  }
  return jwt.sign({ id: String(userId) }, secret, { expiresIn: "7d" });
};

const sendMailSafe = (payload) => {
  transporter.sendMail(payload).catch((error) => {
    console.error("Mail send failed:", error?.message || error);
  });
};

const toUserResponse = (userDoc) => ({
  id: String(userDoc._id),
  name: userDoc.name,
  mobileNumber: userDoc.phone,
  email: userDoc.email || undefined,
  role: "customer",
  profile: userDoc.profile || {},
  createdAt: userDoc.createdAt,
});


// SIGNUP
const handleSignup = async (req, res) => {
  try {
    const { name, username, mobileNumber, password } = req.body;
    const email =
      typeof req.body?.email === "string" && req.body.email.trim()
        ? req.body.email.trim().toLowerCase()
        : undefined;

    if (!name?.trim() || !password) {
      return res.status(400).json({ success: false, message: "Name and password are required" });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
    }

    const phone = mobileNumber ? String(mobileNumber).replace(/\D/g, "").slice(-10) : undefined;
    if (!email && !phone) {
      return res.status(400).json({
        success: false,
        message: "Provide an email address or mobile number",
      });
    }

    if (email) {
      const { createSignupOtp } = require("../services/otpService");
      const otpResult = await createSignupOtp({
        name: name.trim(),
        email,
        password,
        mobileNumber: phone,
      });
      return res.status(201).json({
        success: true,
        requiresVerification: true,
        data: { email: otpResult.email, expiresInMinutes: otpResult.expiresInMinutes },
        message: "Verification code sent to your email",
      });
    }

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      name: name.trim(),
      phone,
      password: hashedPassword,
    });
    await newUser.save();

    const token = signToken(newUser._id);

    sendMailSafe({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: "New User Signup",
      html: `
        <div style="font-family:Arial;padding:20px">
          <h2 style="color:#6d28d9">New User Registered</h2>
          <hr/>
          <p><b>Name:</b> ${name}</p>
          <p><b>Username:</b> ${username || "—"}</p>
          <p><b>Mobile:</b> ${phone}</p>
        </div>
      `,
    });

    return res.json({
      success: true,
      message: "Signup Successful",
      data: {
        user: { ...toUserResponse(newUser), username: username || undefined },
        token,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(error.message?.includes("already") ? 409 : 500).json({
      success: false,
      message: error.message || "Signup Failed",
    });
  }
};

router.post("/signup", handleSignup);
router.post("/register", handleSignup);


// LOGIN
const handleLogin = async (req, res) => {

  try {

    const { loginId, mobileNumber, password } = req.body;

    const resolvedLogin =
      typeof loginId === "string" && loginId.trim()
        ? loginId.trim()
        : typeof mobileNumber === "string"
        ? mobileNumber.trim()
        : "";

    // Find User
    const user = await User.findOne({
      $or: [
        { email: resolvedLogin },
        { phone: resolvedLogin }
      ]
    });

    // User Not Found
    if (!user) {

      return res.status(400).json({
        success: false,
        message: "User not found"
      });

    }

    // Compare Password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    // Wrong Password
    if (!isMatch) {

      return res.status(400).json({
        success: false,
        message: "Invalid Password"
      });

    }

    const token = signToken(user._id);

    // Send login alert async: login response should be fast
    sendMailSafe({

      from: process.env.EMAIL_USER,

      to: process.env.EMAIL_USER,

      subject: "User Login Alert",

      html: `
      
        <div style="font-family:Arial;padding:20px">

          <h2 style="color:#2563eb">
            User Logged In
          </h2>

          <hr/>

          <p><b>Email / Mobile:</b> ${resolvedLogin}</p>

        </div>
      `,
    });

    res.json({
      success: true,
      message: "Login Successful",
      data: {
        user: {
          ...toUserResponse(user),
        },
        token,
      },
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      success: false,
      message: "Login Failed",
    });

  }

};

router.post("/login", handleLogin);

router.get("/me", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.json({ success: true, data: toUserResponse(user) });
  } catch (error) {
    console.error("Fetch profile error:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch profile" });
  }
});

router.patch("/profile", requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const name = typeof req.body?.name === "string" ? req.body.name.trim() : undefined;
    const email =
      typeof req.body?.email === "string" && req.body.email.trim()
        ? req.body.email.trim().toLowerCase()
        : "";
    const profile = req.body?.profile || {};

    if (name) user.name = name;
    if (typeof req.body?.email === "string") {
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ success: false, message: "Invalid email address" });
      }
      if (email) {
        const used = await User.findOne({ email, _id: { $ne: user._id } });
        if (used) {
          return res.status(409).json({ success: false, message: "Email already in use" });
        }
      }
      user.email = email || undefined;
    }

    if (!user.profile) user.profile = {};
    if (profile.address !== undefined) user.profile.address = String(profile.address || "").trim();
    if (profile.city !== undefined) user.profile.city = String(profile.city || "").trim();
    if (profile.state !== undefined) user.profile.state = String(profile.state || "").trim();
    if (profile.landmark !== undefined) user.profile.landmark = String(profile.landmark || "").trim();
    if (profile.avatar !== undefined) user.profile.avatar = String(profile.avatar || "").trim();
    if (profile.pincode !== undefined) {
      const pin = String(profile.pincode || "").replace(/\D/g, "").slice(0, 6);
      if (pin && pin.length !== 6) {
        return res.status(400).json({ success: false, message: "Pincode must be 6 digits" });
      }
      user.profile.pincode = pin;
    }

    await user.save();
    return res.json({ success: true, data: toUserResponse(user), message: "Profile updated successfully" });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ success: false, message: "Failed to update profile" });
  }
});

const changePasswordHandler = async (req, res) => {
  try {
    const currentPassword = String(req.body?.currentPassword || "").trim();
    const newPassword = String(req.body?.newPassword || "").trim();

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: "Current and new password are required" });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: "New password must be at least 8 characters" });
    }
    if (currentPassword === newPassword) {
      return res.status(400).json({ success: false, message: "New password must be different from current password" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.json({ success: true, message: "Password changed successfully" });
  } catch (error) {
    console.error("Change password error:", error);
    return res.status(500).json({ success: false, message: "Failed to change password" });
  }
};

router.put("/password", requireAuth, changePasswordHandler);
router.post("/change-password", requireAuth, changePasswordHandler);

router.post("/verify-otp", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const otp = String(req.body?.otp || "");
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }

    const { verifySignupOtp } = require("../services/otpService");
    const user = await verifySignupOtp(email, otp);
    const token = signToken(user._id);

    return res.status(201).json({
      success: true,
      data: { user: toUserResponse(user), token },
      message: "Email verified successfully",
    });
  } catch (error) {
    const message = error.message || "Verification failed";
    const status =
      message.includes("expired") || message.includes("Incorrect") || message.includes("Enter the")
        ? 400
        : 500;
    return res.status(status).json({ success: false, message });
  }
});

router.post("/resend-otp", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    const { resendSignupOtp } = require("../services/otpService");
    const result = await resendSignupOtp(email);
    return res.json({
      success: true,
      data: result,
      message: "A new verification code has been sent",
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message || "Could not resend OTP" });
  }
});

module.exports = router;