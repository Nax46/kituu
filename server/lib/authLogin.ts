import type { IUser } from '../models/User';
import User from '../models/User';

const DEBUG_AUTH = process.env.DEBUG_AUTH_LOGIN === '1' || process.env.NODE_ENV !== 'production';
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export type LoginIdentifierKind = 'email' | 'mobile' | 'username';

export function isAuthDebugEnabled() {
  return DEBUG_AUTH;
}

/** Normalize login input from the client without destroying usernames. */
export function parseLoginIdentifier(raw: string): {
  kind: LoginIdentifierKind;
  value: string;
} | null {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;

  if (trimmed.includes('@')) {
    return { kind: 'email', value: trimmed.toLowerCase() };
  }

  const digits = trimmed.replace(/\D/g, '').slice(-10);
  if (/^[6-9]\d{9}$/.test(digits) && trimmed.replace(/\D/g, '').length >= 10) {
    return { kind: 'mobile', value: digits };
  }

  if (USERNAME_REGEX.test(trimmed)) {
    return { kind: 'username', value: trimmed.toLowerCase() };
  }

  return null;
}

export async function findUserByLoginId(loginIdentifier: string): Promise<IUser | null> {
  const parsed = parseLoginIdentifier(loginIdentifier);
  if (!parsed) return null;

  if (parsed.kind === 'email') {
    return User.findOne({ email: parsed.value }).select('+password');
  }

  if (parsed.kind === 'mobile') {
    return User.findOne({
      $or: [{ mobileNumber: parsed.value }, { phone: parsed.value }],
    }).select('+password');
  }

  return User.findOne({ username: parsed.value }).select('+password');
}

export function logLoginDebug(payload: Record<string, unknown>) {
  if (DEBUG_AUTH) {
    console.log('[auth-login-debug]', payload);
  }
}
