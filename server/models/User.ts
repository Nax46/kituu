import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';
import { defineModel } from '../lib/defineModel';

export interface IUser extends Document {
  name: string;
  username?: string;
  mobileNumber?: string;
  /** @deprecated Legacy backend field — migrated to mobileNumber on connect */
  phone?: string;
  email?: string;
  password?: string;
  role: 'user' | 'admin';
  isActive: boolean;
  isBanned?: boolean;
  banReason?: string;
  bannedAt?: Date;
  bannedBy?: string;
  deletedAt?: Date;
  lastLoginAt?: Date;
  loginCount: number;
  emailVerified: boolean;
  verifiedAt?: Date;
  profile: {
    avatar?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    landmark?: string;
  };
  createdAt: Date;
  comparePassword: (candidatePassword: string) => Promise<boolean>;
}

const isBcryptHash = (value: string) => /^\$2[aby]\$\d{2}\$/.test(value);

const UserSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      match: [/^[a-z0-9_]{3,20}$/, 'Username must be 3–20 characters (letters, numbers, underscore)'],
    },
    mobileNumber: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian mobile number'],
    },
    phone: {
      type: String,
      trim: true,
      sparse: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
    },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    isActive: { type: Boolean, default: true },
    isBanned: { type: Boolean, default: false, index: true },
    banReason: { type: String, default: '' },
    bannedAt: { type: Date },
    bannedBy: { type: String, default: '' },
    deletedAt: { type: Date },
    lastLoginAt: { type: Date },
    loginCount: { type: Number, default: 0, min: 0 },
    emailVerified: { type: Boolean, default: true },
    verifiedAt: { type: Date },
    profile: {
      avatar: { type: String, default: '' },
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
      landmark: { type: String, default: '' },
    },
  },
  { timestamps: true }
);

UserSchema.pre('save', async function (this: IUser) {
  if (!this.isModified('password') || !this.password) return;

  // Avoid double-hashing if value is already a bcrypt hash
  if (isBcryptHash(this.password)) return;

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

UserSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  if (!candidatePassword || !this.password) return false;

  const stored = this.password;

  if (isBcryptHash(stored)) {
    try {
      return await bcrypt.compare(candidatePassword, stored);
    } catch {
      return false;
    }
  }

  // Legacy plain-text passwords (migrate on next successful login/change)
  return stored === candidatePassword;
};

const User = defineModel<IUser>('User', UserSchema);

export default User;
