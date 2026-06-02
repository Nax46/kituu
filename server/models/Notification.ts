// import mongoose, { Schema, Document } from 'mongoose';

// export type NotificationType = 'order' | 'system' | 'shipping' | 'payment';

// export interface INotification extends Document {
//   userId: mongoose.Types.ObjectId;
//   title: string;
//   message: string;
//   type: NotificationType;
//   href?: string;
//   isRead: boolean;
//   createdAt: Date;
//   updatedAt: Date;
// }

// const NotificationSchema = new Schema(
//   {
//     userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
//     title: { type: String, required: true, trim: true },
//     message: { type: String, required: true, trim: true },
//     type: {
//       type: String,
//       enum: ['order', 'system', 'shipping', 'payment'],
//       default: 'order',
//     },
//     href: { type: String, default: '' },
//     isRead: { type: Boolean, default: false, index: true },
//   },
//   { timestamps: true }
// );

// NotificationSchema.index({ userId: 1, createdAt: -1 });

// const Notification =
//   mongoose.models.Notification ||
//   mongoose.model<INotification>('Notification', NotificationSchema);

// export default Notification;



import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export type NotificationType = 'order' | 'system' | 'shipping' | 'payment';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: NotificationType;
  href?: string;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['order', 'system', 'shipping', 'payment'],
      default: 'order',
    },
    href: {
      type: String,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

NotificationSchema.index({ userId: 1, createdAt: -1 });

const Notification = defineModel<INotification>('Notification', NotificationSchema);

export default Notification;
