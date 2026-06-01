import type { Request } from 'express';
import LoginHistory from '../models/LoginHistory';
import User from '../models/User';

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  if (Array.isArray(forwarded) && forwarded[0]) return String(forwarded[0]).trim();
  return req.socket?.remoteAddress || '';
}

export function parseClientMeta(userAgent: string) {
  const ua = userAgent || 'Unknown';
  let device = 'Desktop';
  if (/mobile|android|iphone|ipad/i.test(ua)) device = 'Mobile';
  else if (/tablet|ipad/i.test(ua)) device = 'Tablet';

  let browser = 'Unknown';
  if (/edg\//i.test(ua)) browser = 'Edge';
  else if (/chrome\//i.test(ua)) browser = 'Chrome';
  else if (/firefox\//i.test(ua)) browser = 'Firefox';
  else if (/safari\//i.test(ua)) browser = 'Safari';

  return { device, browser };
}

export async function recordUserLogin(userId: string, req: Request) {
  const userAgent = String(req.headers['user-agent'] || '');
  const { device, browser } = parseClientMeta(userAgent);
  const ip = getClientIp(req);

  await LoginHistory.create({
    userId,
    loginTime: new Date(),
    device,
    browser,
    ip,
    userAgent,
  });

  await User.findByIdAndUpdate(userId, {
    $set: { lastLoginAt: new Date() },
    $inc: { loginCount: 1 },
  });
}
