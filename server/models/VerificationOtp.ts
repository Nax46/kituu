import { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface IVerificationOtp extends Document {
  email: string;
  otp: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
  name?: string;
  username?: string;
  passwordHash?: string;
  mobileNumber?: string;
  attempts: number;
}

const VerificationOtpSchema = new Schema<IVerificationOtp>(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
    name: { type: String, trim: true },
    username: { type: String, trim: true, lowercase: true },
    passwordHash: { type: String, select: false },
    mobileNumber: { type: String, trim: true },
    attempts: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'verification_otps' },
);

VerificationOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const VerificationOtp = defineModel<IVerificationOtp>('VerificationOtp', VerificationOtpSchema);

export default VerificationOtp;
