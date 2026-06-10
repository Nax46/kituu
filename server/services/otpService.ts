import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import VerificationOtp from '../models/VerificationOtp';
import User from '../models/User';
import { sendOtpEmail } from '../lib/resend';

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const BCRYPT_ROUNDS = 12;

function generateOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(BCRYPT_ROUNDS);
  return bcrypt.hash(password, salt);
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
  const passwordHash = await hashPassword(params.password);

  console.log(`[OTP] Generated 6-digit code for ${email} (expires at ${expiresAt.toISOString()})`);

  await VerificationOtp.deleteMany({ email });

  await VerificationOtp.create({
    email,
    otp,
    expiresAt,
    name: params.name.trim(),
    passwordHash,
    mobileNumber: params.mobileNumber,
    attempts: 0,
  });

  try {
    await sendOtpEmail(email, otp, OTP_EXPIRY_MINUTES, params.name);
  } catch (error) {
    await VerificationOtp.deleteMany({ email });
    console.error(`[OTP] Email send failed for ${email} — pending OTP record deleted`);
    throw error;
  }

  return { email, expiresAt, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

export async function resendSignupOtp(emailRaw: string) {
  const email = emailRaw.trim().toLowerCase();
  const row = await VerificationOtp.findOne({ email }).select('+passwordHash');
  if (!row) {
    throw new Error('No pending verification found for this email');
  }

  const previousOtp = row.otp;
  const previousExpiresAt = row.expiresAt;
  const previousAttempts = row.attempts;

  const otp = generateOtp();
  console.log(`[OTP] Resend — generated new 6-digit code for ${email}`);

  row.otp = otp;
  row.expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  row.attempts = 0;
  await row.save();

  try {
    await sendOtpEmail(email, otp, OTP_EXPIRY_MINUTES, row.name || 'there');
  } catch (error) {
    row.otp = previousOtp;
    row.expiresAt = previousExpiresAt;
    row.attempts = previousAttempts;
    await row.save();
    console.error(`[OTP] Resend email failed for ${email} — OTP record reverted to previous state`);
    throw error;
  }

  return { email, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

export async function verifySignupOtp(emailRaw: string, otpInput: string) {
  const email = emailRaw.trim().toLowerCase();
  const otp = String(otpInput).replace(/\D/g, '').slice(0, 6);
  if (otp.length !== 6) {
    throw new Error('Enter the 6-digit OTP');
  }

  const row = await VerificationOtp.findOne({ email }).select('+passwordHash');
  if (!row) {
    throw new Error('No pending verification found. Please register again.');
  }

  if (row.expiresAt.getTime() < Date.now()) {
    await VerificationOtp.deleteOne({ _id: row._id });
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
    await VerificationOtp.deleteOne({ _id: row._id });
    throw new Error('Email already registered. Please log in.');
  }

  if (!row.passwordHash) {
    await VerificationOtp.deleteOne({ _id: row._id });
    throw new Error('Registration data expired. Please register again.');
  }

  const user = new User({
    name: row.name || 'OnCanvas Customer',
    email,
    password: row.passwordHash,
    ...(row.mobileNumber ? { mobileNumber: row.mobileNumber } : {}),
    emailVerified: true,
    verifiedAt: new Date(),
    isActive: true,
  });
  await user.save();

  await VerificationOtp.deleteOne({ _id: row._id });

  return user;
}
