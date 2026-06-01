import mongoose from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface IContactMessage extends mongoose.Document {
  name: string;
  email?: string;
  phone?: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true },
    phone: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

const ContactMessage = defineModel<IContactMessage>('ContactMessage', contactMessageSchema);

export default ContactMessage;
