const mongoose = require("mongoose");

const emailOtpSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
    verified: { type: Boolean, default: false },
    name: { type: String, trim: true },
    username: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String, select: false },
    phone: { type: String, trim: true },
    attempts: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: "email_otps" }
);

module.exports = mongoose.models.EmailOtp || mongoose.model("EmailOtp", emailOtpSchema);
