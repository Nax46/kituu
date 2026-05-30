import mongoose, { Schema, Document } from 'mongoose';

export interface ISettings extends Document {
  storeName: string;
  contactNumber: string;
  email: string;
  shippingCharges: number;
  freeShippingThreshold: number;
  gstPercent: number;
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
    shippingCharges: { type: Number, default: 99, min: 0 },
    freeShippingThreshold: { type: Number, default: 1999, min: 0 },
    gstPercent: { type: Number, default: 18, min: 0, max: 100 },
    socialLinks: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
  },
  { timestamps: true },
);

const Settings: mongoose.Model<ISettings> =
  mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export async function getOrCreateSettings(): Promise<ISettings> {
  let doc = await Settings.findOne();
  if (!doc) {
    doc = await Settings.create({});
  }
  return doc;
}

export default Settings;
