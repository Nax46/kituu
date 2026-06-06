import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export interface IStockNotification extends Document {
  productId: number;
  userId?: mongoose.Types.ObjectId;
  email: string;
  completed: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const StockNotificationSchema = new Schema<IStockNotification>(
  {
    productId: { type: Number, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: Date },
  },
  { timestamps: true, collection: 'stock_notifications' },
);

StockNotificationSchema.index({ productId: 1, email: 1, completed: 1 });

const StockNotification = defineModel<IStockNotification>('StockNotification', StockNotificationSchema);

export default StockNotification;
