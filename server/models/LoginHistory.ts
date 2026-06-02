import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface ILoginHistory extends Document {
  userId: mongoose.Types.ObjectId;
  loginTime: Date;
  logoutTime?: Date;
  device?: string;
  browser?: string;
  ip?: string;
  userAgent?: string;
}

const LoginHistorySchema = new Schema<ILoginHistory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    loginTime: { type: Date, default: Date.now, index: true },
    logoutTime: { type: Date },
    device: { type: String, default: '' },
    browser: { type: String, default: '' },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: false },
);

LoginHistorySchema.index({ userId: 1, loginTime: -1 });

const LoginHistory = defineModel<ILoginHistory>('LoginHistory', LoginHistorySchema);

export default LoginHistory;
