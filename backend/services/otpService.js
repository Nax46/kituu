const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const EmailOtp = require("../models/EmailOtp");
const User = require("../models/User");
const { sendOtpEmail } = require("../lib/resend");

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;

function generateOtp() {
  return String(crypto.randomInt(100000, 999999));
}

async function createSignupOtp({ name, email, password, mobileNumber }) {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new Error("Email already registered");
  }

  const phone = mobileNumber ? String(mobileNumber).replace(/\D/g, "").slice(-10) : undefined;
  if (phone) {
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      throw new Error("Mobile number already registered");
    }
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  const passwordHash = await bcrypt.hash(password, 10);

  await EmailOtp.deleteMany({ email: normalizedEmail, verified: false });
  await EmailOtp.create({
    email: normalizedEmail,
    otp,
    expiresAt,
    verified: false,
    name: name.trim(),
    passwordHash,
    phone,
    attempts: 0,
  });

  await sendOtpEmail(normalizedEmail, otp, OTP_EXPIRY_MINUTES, name);
  return { email: normalizedEmail, expiresAt, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

async function resendSignupOtp(emailRaw) {
  const email = emailRaw.trim().toLowerCase();
  const row = await EmailOtp.findOne({ email, verified: false }).select("+passwordHash");
  if (!row) {
    throw new Error("No pending verification found for this email");
  }

  const otp = generateOtp();
  row.otp = otp;
  row.expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  row.attempts = 0;
  await row.save();

  await sendOtpEmail(email, otp, OTP_EXPIRY_MINUTES, row.name || "there");
  return { email, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

async function verifySignupOtp(emailRaw, otpInput) {
  const email = emailRaw.trim().toLowerCase();
  const otp = String(otpInput).replace(/\D/g, "").slice(0, 6);
  if (otp.length !== 6) {
    throw new Error("Enter the 6-digit OTP");
  }

  const row = await EmailOtp.findOne({ email, verified: false }).select("+passwordHash");
  if (!row) {
    throw new Error("No pending verification found. Please register again.");
  }

  if (row.expiresAt.getTime() < Date.now()) {
    throw new Error("OTP has expired. Please request a new code.");
  }

  if (row.attempts >= MAX_ATTEMPTS) {
    throw new Error("Too many failed attempts. Please request a new OTP.");
  }

  if (row.otp !== otp) {
    row.attempts += 1;
    await row.save();
    throw new Error("Incorrect OTP. Please try again.");
  }

  const duplicate = await User.findOne({ email });
  if (duplicate) {
    row.verified = true;
    await row.save();
    throw new Error("Email already registered. Please log in.");
  }

  const user = new User({
    name: row.name || "OnCanvas Customer",
    email,
    phone: row.phone,
    password: row.passwordHash,
  });
  await user.save();

  row.verified = true;
  await row.save();

  return user;
}

module.exports = { createSignupOtp, resendSignupOtp, verifySignupOtp };
