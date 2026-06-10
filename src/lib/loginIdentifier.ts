const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;

export type LoginIdentifierKind = "email" | "mobile" | "username";

/** Client-side normalization — must match server parseLoginIdentifier. */
export function normalizeLoginId(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (trimmed.includes("@")) {
    return trimmed.toLowerCase();
  }

  const digits = trimmed.replace(/\D/g, "").slice(-10);
  if (/^[6-9]\d{9}$/.test(digits) && trimmed.replace(/\D/g, "").length >= 10) {
    return digits;
  }

  if (USERNAME_REGEX.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  return null;
}

export function validateLoginIdentifier(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return "Enter your email, username, or mobile number";
  if (trimmed.includes("@")) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return "Enter a valid email address";
    return null;
  }
  const digits = trimmed.replace(/\D/g, "").slice(-10);
  if (/^[6-9]\d{9}$/.test(digits) && trimmed.replace(/\D/g, "").length >= 10) return null;
  if (USERNAME_REGEX.test(trimmed)) return null;
  return "Enter a valid email, username, or 10-digit mobile number";
}
