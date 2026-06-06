import crypto from 'crypto';
import EmailOtp from '../models/EmailOtp';
import User from '../models/User';
import { sendOtpEmail } from '../lib/resend';

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;

function generateOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export async function createSignupOtp(params: {
  name: string;
  email: string;
  password: string;
  mobileNumber?: string;
}) {
  const email = params.email.trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing) {
    throw new Error('Email already registered');
  }

  if (params.mobileNumber) {
    const existingMobile = await User.findOne({ mobileNumber: params.mobileNumber });
    if (existingMobile) {
      throw new Error('Mobile number already registered');
    }
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await EmailOtp.deleteMany({ email, verified: false });

  await EmailOtp.create({
    email,
    otp,
    expiresAt,
    verified: false,
    name: params.name.trim(),
    password: params.password,
    mobileNumber: params.mobileNumber,
    attempts: 0,
  });

  await sendOtpEmail(email, otp, OTP_EXPIRY_MINUTES, params.name);
  return { email, expiresAt, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

export async function resendSignupOtp(emailRaw: string) {
  const email = emailRaw.trim().toLowerCase();
  const row = await EmailOtp.findOne({ email, verified: false }).select('+password');
  if (!row) {
    throw new Error('No pending verification found for this email');
  }

  const otp = generateOtp();
  row.otp = otp;
  row.expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  row.attempts = 0;
  await row.save();

  await sendOtpEmail(email, otp, OTP_EXPIRY_MINUTES, row.name || 'there');
  return { email, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

export async function verifySignupOtp(emailRaw: string, otpInput: string) {
  const email = emailRaw.trim().toLowerCase();
  const otp = String(otpInput).replace(/\D/g, '').slice(0, 6);
  if (otp.length !== 6) {
    throw new Error('Enter the 6-digit OTP');
  }

  const row = await EmailOtp.findOne({ email, verified: false }).select('+password');
  if (!row) {
    throw new Error('No pending verification found. Please register again.');
  }

  if (row.expiresAt.getTime() < Date.now()) {
    throw new Error('OTP has expired. Please request a new code.');
  }

  if (row.attempts >= MAX_ATTEMPTS) {
    throw new Error('Too many failed attempts. Please request a new OTP.');
  }

  if (row.otp !== otp) {
    row.attempts += 1;
    await row.save();
    throw new Error('Incorrect OTP. Please try again.');
  }

  const duplicate = await User.findOne({ email });
  if (duplicate) {
    row.verified = true;
    await row.save();
    throw new Error('Email already registered. Please log in.');
  }

  const user = new User({
    name: row.name || 'OnCanvas Customer',
    email,
    password: row.password,
    ...(row.mobileNumber ? { mobileNumber: row.mobileNumber } : {}),
    emailVerified: true,
    verifiedAt: new Date(),
    isActive: true,
  });
  await user.save();

  row.verified = true;
  await row.save();

  return user;
}
