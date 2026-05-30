import mongoose, { Schema, Document } from 'mongoose';

export type CustomDesignStatus =
  | 'received'
  | 'under_review'
  | 'quoted'
  | 'approved'
  | 'in_production'
  | 'completed'
  | 'rejected';

export interface ICustomDesign extends Document {
  name: string;
  phone: string;
  email?: string;
  location?: string;
  size?: string;
  material?: string;
  description: string;
  referenceImageUrl: string;
  adminNotes: string;
  status: CustomDesignStatus;
  createdAt: Date;
  updatedAt: Date;
}

const CustomDesignSchema = new Schema<ICustomDesign>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true },
    location: { type: String, default: '' },
    size: { type: String, default: '' },
    material: { type: String, default: '' },
    description: { type: String, required: true },
    referenceImageUrl: { type: String, default: '' },
    adminNotes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['received', 'under_review', 'quoted', 'approved', 'in_production', 'completed', 'rejected'],
      default: 'received',
      index: true,
    },
  },
  { timestamps: true },
);

const CustomDesign: mongoose.Model<ICustomDesign> =
  mongoose.models.CustomDesign ||
  mongoose.model<ICustomDesign>('CustomDesign', CustomDesignSchema);

export default CustomDesign;
