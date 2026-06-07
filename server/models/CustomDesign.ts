import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export type CustomDesignStatus =
  | 'received'
  | 'under_review'
  | 'quotation_sent'
  | 'approved'
  | 'in_production'
  | 'ready'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  // legacy aliases
  | 'quoted'
  | 'completed'
  | 'rejected';

export interface StatusHistoryEntry {
  status: CustomDesignStatus;
  note?: string;
  at: Date;
  by?: string;
}

export interface QuotationData {
  amount?: number;
  currency?: string;
  validUntil?: Date;
  summary?: string;
  sentAt?: Date;
}

export interface ICustomDesign extends Document {
  name: string;
  phone: string;
  email?: string;
  category?: string;
  budget?: string;
  description: string;
  referenceImageUrls: string[];
  deliveryCity?: string;
  expectedDeliveryDate?: Date;
  location?: string;
  size?: string;
  material?: string;
  referenceImageUrl: string;
  adminNotes: string;
  status: CustomDesignStatus;
  statusHistory: StatusHistoryEntry[];
  quotationData?: QuotationData;
  userId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const StatusHistorySchema = new Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: '' },
    at: { type: Date, default: Date.now },
    by: { type: String, default: 'admin' },
  },
  { _id: false },
);

const QuotationSchema = new Schema(
  {
    amount: { type: Number, min: 0 },
    currency: { type: String, default: 'INR' },
    validUntil: { type: Date },
    summary: { type: String, default: '' },
    sentAt: { type: Date },
  },
  { _id: false },
);

const CustomDesignSchema = new Schema<ICustomDesign>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    category: { type: String, default: '', trim: true },
    budget: { type: String, default: '', trim: true },
    description: { type: String, required: true },
    referenceImageUrls: { type: [String], default: [] },
    deliveryCity: { type: String, default: '', trim: true },
    expectedDeliveryDate: { type: Date },
    location: { type: String, default: '' },
    size: { type: String, default: '' },
    material: { type: String, default: '' },
    referenceImageUrl: { type: String, default: '' },
    adminNotes: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'received',
        'under_review',
        'quotation_sent',
        'approved',
        'in_production',
        'ready',
        'shipped',
        'delivered',
        'cancelled',
        'quoted',
        'completed',
        'rejected',
      ],
      default: 'received',
      index: true,
    },
    statusHistory: { type: [StatusHistorySchema], default: [] },
    quotationData: { type: QuotationSchema },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  },
  { timestamps: true },
);

const CustomDesign = defineModel<ICustomDesign>('CustomDesign', CustomDesignSchema);

export default CustomDesign;
