import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface IEmailOtp extends Document {
  email: string;
  otp: string;
  expiresAt: Date;
  verified: boolean;
  name?: string;
  password?: string;
  mobileNumber?: string;
  attempts: number;
  createdAt: Date;
  updatedAt: Date;
}

const EmailOtpSchema = new Schema<IEmailOtp>(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true, index: true },
    verified: { type: Boolean, default: false },
    name: { type: String, trim: true },
    password: { type: String, select: false },
    mobileNumber: { type: String, trim: true },
    attempts: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, collection: 'email_otps' },
);

const EmailOtp = defineModel<IEmailOtp>('EmailOtp', EmailOtpSchema);

export default EmailOtp;
