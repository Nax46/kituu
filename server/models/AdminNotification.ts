import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export type AdminNotificationType = 'new_order' | 'new_user' | 'custom_design' | 'system';

export interface IAdminNotification extends Document {
  title: string;
  message: string;
  type: AdminNotificationType;
  href: string;
  isRead: boolean;
  meta?: Record<string, unknown>;
  createdAt: Date;
}

const AdminNotificationSchema = new Schema<IAdminNotification>(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['new_order', 'new_user', 'custom_design', 'system'],
      default: 'system',
    },
    href: { type: String, default: '' },
    isRead: { type: Boolean, default: false, index: true },
    meta: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

const AdminNotification = defineModel<IAdminNotification>(
  'AdminNotification',
  AdminNotificationSchema,
);

export default AdminNotification;
