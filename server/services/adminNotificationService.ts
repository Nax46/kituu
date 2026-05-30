import AdminNotification, { type AdminNotificationType } from '../models/AdminNotification';

export async function notifyAdmin(params: {
  title: string;
  message: string;
  type: AdminNotificationType;
  href?: string;
  meta?: Record<string, unknown>;
}) {
  try {
    await AdminNotification.create({
      title: params.title,
      message: params.message,
      type: params.type,
      href: params.href || '',
      meta: params.meta,
      isRead: false,
    });
  } catch (err) {
    console.error('Admin notification failed:', err);
  }
}
