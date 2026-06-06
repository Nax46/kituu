import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface ISettings extends Document {
  storeName: string;
  contactNumber: string;
  email: string;
  storeAddress: string;
  shippingCharges: number;
  freeShippingThreshold: number;
  gstPercent: number;
  /** If set, only these states receive delivery. Empty = all valid Indian pincodes. */
  serviceableStates?: string[];
  /** Pincodes where delivery is blocked */
  blockedPincodes?: string[];
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  updatedAt: Date;
}

const SettingsSchema = new Schema<ISettings>(
  {
    storeName: { type: String, default: 'OnCanvas' },
    contactNumber: { type: String, default: '' },
    email: { type: String, default: 'support@oncanvas.art' },
    storeAddress: { type: String, default: '' },
    shippingCharges: { type: Number, default: 99, min: 0 },
    freeShippingThreshold: { type: Number, default: 1999, min: 0 },
    gstPercent: { type: Number, default: 18, min: 0, max: 100 },
    serviceableStates: { type: [String], default: [] },
    blockedPincodes: { type: [String], default: [] },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
  },
  { timestamps: true },
);

const Settings = defineModel<ISettings>('Settings', SettingsSchema);

export async function getOrCreateSettings(): Promise<ISettings> {
  let doc = await Settings.findOne();
  if (!doc) {
    doc = await Settings.create({});
  }
  return doc;
}

export default Settings;
