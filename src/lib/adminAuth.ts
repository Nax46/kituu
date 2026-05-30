const ADMIN_TOKEN_KEY = "oncanvas_admin_token";
const ADMIN_SESSION_KEY = "oncanvas_admin_session";

export interface AdminSession {
  email: string;
  role: "admin";
  loggedInAtISO: string;
}

function decodeJwtExp(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] || ""));
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function getAdminToken(): string | null {
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (!token) return null;
  const exp = decodeJwtExp(token);
  if (exp && Date.now() >= exp) {
    logoutAdmin();
    return null;
  }
  return token;
}

export function getAdminSession(): AdminSession | null {
  const raw = localStorage.getItem(ADMIN_SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated(): boolean {
  return Boolean(getAdminToken());
}

export function persistAdminSession(token: string, email: string) {
  const session: AdminSession = {
    email,
    role: "admin",
    loggedInAtISO: new Date().toISOString(),
  };
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
  localStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify(session));
}

export function logoutAdmin() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_SESSION_KEY);
}
