import mongoose from 'mongoose';
import Notification from '../models/Notification';

export async function createUserNotification(params: {
  userId: string | mongoose.Types.ObjectId;
  title: string;
  message: string;
  type?: 'order' | 'system' | 'shipping' | 'payment';
  href?: string;
}) {
  return Notification.create({
    userId: params.userId,
    title: params.title,
    message: params.message,
    type: params.type || 'order',
    href: params.href || '',
    isRead: false,
  });
}
