import mongoose from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface INewsletter extends mongoose.Document {
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const newsletterSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true },
);

const Newsletter = defineModel<INewsletter>('Newsletter', newsletterSchema);

export default Newsletter;
