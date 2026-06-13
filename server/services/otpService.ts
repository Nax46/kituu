import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import VerificationOtp from '../models/VerificationOtp';
import User from '../models/User';
import { sendOtpEmail } from '../lib/resend';

const OTP_EXPIRY_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const BCRYPT_ROUNDS = 12;
const DEBUG_OTP = process.env.DEBUG_AUTH_LOGIN === '1' || process.env.NODE_ENV !== 'production';
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

function logOtpDebug(payload: Record<string, unknown>) {
  if (DEBUG_OTP) console.log('[auth-otp-debug]', payload);
}

async function findUserByMobile(digits: string) {
  return User.findOne({ $or: [{ mobileNumber: digits }, { phone: digits }] });
}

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
  username?: string;
}) {
  const email = params.email.trim().toLowerCase();
  const username = params.username?.trim().toLowerCase();

  const existing = await User.findOne({ email });
  if (existing) {
    logOtpDebug({ step: 'create', email, userFound: true, userId: String(existing._id) });
    throw new Error('Email already registered. Please log in with your email and password.');
  }

  if (username) {
    if (!USERNAME_REGEX.test(username)) {
      throw new Error('Username must be 3–20 characters (letters, numbers, underscore)');
    }
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      throw new Error('Username already taken');
    }
  }

  if (params.mobileNumber) {
    const existingMobile = await findUserByMobile(params.mobileNumber);
    if (existingMobile) {
      throw new Error('Mobile number already registered');
    }
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  const passwordHash = await hashPassword(params.password);

  console.log(`[OTP] Generated 6-digit code for ${email} (expires at ${expiresAt.toISOString()})`);

  await VerificationOtp.deleteMany({ email, purpose: 'signup' });

  await VerificationOtp.create({
    email,
    otp,
    expiresAt,
    purpose: 'signup',
    name: params.name.trim(),
    ...(username ? { username } : {}),
    passwordHash,
    mobileNumber: params.mobileNumber,
    attempts: 0,
  });

  logOtpDebug({ step: 'create', email, otpCreated: true, username, mobileNumber: params.mobileNumber });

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
  const row = await VerificationOtp.findOne({ email, purpose: 'signup' }).select('+passwordHash');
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

  const row = await VerificationOtp.findOne({ email, purpose: 'signup' }).select('+passwordHash');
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
    ...(row.username ? { username: row.username } : {}),
    ...(row.mobileNumber ? { mobileNumber: row.mobileNumber, phone: row.mobileNumber } : {}),
    emailVerified: true,
    verifiedAt: new Date(),
    isActive: true,
  });
  // Pre-hashed by OTP flow — assign after construct so pre-save hook skips re-hash
  user.password = row.passwordHash;
  user.markModified('password');

  try {
    await user.save();
    logOtpDebug({
      step: 'verify',
      email,
      otpVerified: true,
      userCreated: true,
      userId: String(user._id),
      userSaved: true,
    });
  } catch (saveErr) {
    logOtpDebug({ step: 'verify', email, otpVerified: true, userCreated: false, userSaved: false, error: saveErr });
    throw saveErr;
  }

  await VerificationOtp.deleteOne({ _id: row._id });

  return user;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function createEmailChangeOtp(userId: string, currentEmail: string, newEmailRaw: string) {
  const email = currentEmail.trim().toLowerCase();
  const newEmail = newEmailRaw.trim().toLowerCase();

  if (!EMAIL_REGEX.test(newEmail)) {
    throw new Error('Please provide a valid email address');
  }
  if (newEmail === email) {
    throw new Error('New email must be different from your current email');
  }

  const taken = await User.findOne({ email: newEmail });
  if (taken) {
    throw new Error('Email already in use');
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);

  await VerificationOtp.deleteMany({ userId, purpose: 'email_change' });

  await VerificationOtp.create({
    email,
    otp,
    expiresAt,
    purpose: 'email_change',
    userId,
    newEmail,
    attempts: 0,
  });

  try {
    await sendOtpEmail(email, otp, OTP_EXPIRY_MINUTES, 'there');
  } catch (error) {
    await VerificationOtp.deleteMany({ userId, purpose: 'email_change' });
    throw error;
  }

  return { email, newEmail, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

export async function resendEmailChangeOtp(userId: string) {
  const row = await VerificationOtp.findOne({ userId, purpose: 'email_change' });
  if (!row) {
    throw new Error('No pending email change request. Please start again.');
  }

  const previousOtp = row.otp;
  const previousExpiresAt = row.expiresAt;
  const previousAttempts = row.attempts;

  const otp = generateOtp();
  row.otp = otp;
  row.expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
  row.attempts = 0;
  await row.save();

  try {
    await sendOtpEmail(row.email, otp, OTP_EXPIRY_MINUTES, 'there');
  } catch (error) {
    row.otp = previousOtp;
    row.expiresAt = previousExpiresAt;
    row.attempts = previousAttempts;
    await row.save();
    throw error;
  }

  return { email: row.email, expiresInMinutes: OTP_EXPIRY_MINUTES };
}

export async function verifyEmailChangeOtp(userId: string, otpInput: string) {
  const otp = String(otpInput).replace(/\D/g, '').slice(0, 6);
  if (otp.length !== 6) {
    throw new Error('Enter the 6-digit OTP');
  }

  const row = await VerificationOtp.findOne({ userId, purpose: 'email_change' });
  if (!row || !row.newEmail) {
    throw new Error('No pending email change request. Please start again.');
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

  const newEmail = row.newEmail.trim().toLowerCase();
  const taken = await User.findOne({ email: newEmail, _id: { $ne: userId } });
  if (taken) {
    await VerificationOtp.deleteOne({ _id: row._id });
    throw new Error('Email already in use');
  }

  const user = await User.findById(userId);
  if (!user) {
    await VerificationOtp.deleteOne({ _id: row._id });
    throw new Error('User not found');
  }

  user.email = newEmail;
  user.emailVerified = true;
  await user.save();
  await VerificationOtp.deleteOne({ _id: row._id });

  return user;
}
