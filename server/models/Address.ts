import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface IAddress extends Document {
  userId: mongoose.Types.ObjectId;
  label: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, default: 'Home' },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine1: { type: String, required: true, trim: true },
    addressLine2: { type: String, default: '' },
    city: { type: String, required: true, trim: true },
    state: { type: String, default: '' },
    pincode: { type: String, required: true, trim: true },
    landmark: { type: String, default: '' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

AddressSchema.index({ userId: 1, isDefault: 1 });

const Address = defineModel<IAddress>('Address', AddressSchema);

export default Address;
