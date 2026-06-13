import { getApiUrl } from "@/lib/api";
import { getAdminToken } from "@/lib/adminAuth";

async function adminFetch<T = unknown>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getAdminToken();
  if (!token) throw new Error("Admin session expired. Please log in again.");

  const res = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers as Record<string, string>),
    },
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid server response (${res.status})`);
    }
  }

  if (!res.ok) {
    throw new Error(
      (typeof data.message === "string" && data.message) ||
        (typeof data.error === "string" && data.error) ||
        `Request failed (${res.status})`,
    );
  }

  return data as T;
}

export async function fetchAdminHealth(): Promise<{
  success: boolean;
  dbConnected: boolean;
  message?: string;
}> {
  const token = getAdminToken();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${getApiUrl()}/admin/health`, { headers });
  } catch {
    return {
      success: false,
      dbConnected: false,
      message: "Cannot reach API server. Run: cd server && npm run dev",
    };
  }

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      return { success: false, dbConnected: false, message: "Invalid health response" };
    }
  }

  return {
    success: Boolean(data.success),
    dbConnected: Boolean(data.dbConnected),
    message: typeof data.message === "string" ? data.message : undefined,
  };
}

export async function adminLogin(email: string, password: string) {
  let res: Response;
  const body = JSON.stringify({ email: email.trim(), password: password.trim() });
  const headers = { "Content-Type": "application/json" };
  try {
    res = await fetch(`${getApiUrl()}/admin/login`, { method: "POST", headers, body });
    if (res.status === 404) {
      res = await fetch(`${getApiUrl()}/admin/auth/login`, { method: "POST", headers, body });
    }
  } catch {
    try {
      res = await fetch(`${getApiUrl()}/admin/auth/login`, {
        method: "POST",
        headers,
        body,
      });
    } catch {
      throw new Error(
        "Cannot reach the API server. Start it with: cd server && npm run dev",
      );
    }
  }
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`Invalid server response (${res.status})`);
    }
  }
  if (!res.ok) {
    throw new Error(
      (typeof data.message === "string" && data.message) || "Login failed",
    );
  }
  if (!data.data || typeof data.data !== "object") {
    throw new Error("Invalid login response");
  }
  return data.data as { token: string; admin: { email: string } };
}

// Dashboard
export async function fetchAdminStats() {
  const res = await adminFetch<{ success: boolean; data: Record<string, number> }>(
    "/admin/dashboard/stats",
  );
  return res.data;
}

export interface AdminProductRow {
  _id: string;
  productId: number;
  name: string;
  category: string;
  price: number;
  salePrice?: number;
  stock: number;
  reservedStock: number;
  availableStock: number;
  image: string;
  isActive: boolean;
}

function normalizeAdminProductRow(raw: Record<string, unknown>): AdminProductRow {
  const stock = Math.max(0, Number(raw.stock) || 0);
  const reservedStock = Math.max(0, Number(raw.reservedStock) || 0);
  const availableStock = Math.max(0, stock - reservedStock);
  return {
    _id: String(raw._id ?? ""),
    productId: Number(raw.productId) || 0,
    name: String(raw.name ?? "Untitled"),
    category: String(raw.category ?? ""),
    price: Number(raw.price) || 0,
    salePrice: raw.salePrice != null ? Number(raw.salePrice) : undefined,
    stock,
    reservedStock,
    availableStock,
    image: String(raw.image ?? ""),
    isActive: raw.isActive !== false,
  };
}

// Products
export async function fetchAdminProducts(includeInactive = true) {
  const res = await adminFetch<{
    success: boolean;
    data: unknown[];
    count?: number;
    seeded?: boolean;
  }>(`/admin/products?includeInactive=${includeInactive}`);
  const list = Array.isArray(res.data) ? res.data : [];
  const rows = list.map((item) => normalizeAdminProductRow(item as Record<string, unknown>));
  return { rows, count: res.count ?? rows.length, seeded: Boolean(res.seeded) };
}

export async function fetchAdminProduct(id: string) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/products/${id}`);
  return res.data;
}

export async function createAdminProduct(payload: Record<string, unknown>) {
  const res = await adminFetch<{ success: boolean; data: unknown }>("/admin/products", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function updateAdminProduct(id: string, payload: Record<string, unknown>) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function setAdminProductActive(id: string, isActive: boolean) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/products/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
  return res.data;
}

export async function deleteAdminProduct(id: string, hard = false) {
  await adminFetch(`/admin/products/${id}?hard=${hard}`, { method: "DELETE" });
}

export async function updateAdminProductStock(
  id: string,
  action: "increase" | "decrease" | "set",
  quantity: number,
) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/products/${id}/stock`, {
    method: "PATCH",
    body: JSON.stringify({ action, quantity }),
  });
  return res.data;
}

export async function uploadProductImage(file: File): Promise<string> {
  const token = getAdminToken();
  if (!token) throw new Error("Admin session expired");

  const form = new FormData();
  form.append("image", file);

  const res = await fetch(`${getApiUrl()}/admin/products/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Upload failed");
  return (data.data as { url: string }).url;
}

// Orders
export async function fetchAdminOrders(params?: { status?: string; q?: string }) {
  const q = new URLSearchParams();
  if (params?.status) q.set("status", params.status);
  if (params?.q) q.set("q", params.q);
  const res = await adminFetch<{ success: boolean; data: unknown[] }>(
    `/admin/orders${q.toString() ? `?${q}` : ""}`,
  );
  return res.data;
}

export async function fetchAdminOrder(id: string) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/orders/${id}`);
  return res.data;
}

export async function updateAdminOrderStatus(id: string, status: string) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(
    `/admin/orders/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
  return res.data;
}

export async function cancelAdminOrder(id: string, cancellationReason: string) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(
    `/admin/orders/${encodeURIComponent(id)}/cancel`,
    { method: "PATCH", body: JSON.stringify({ cancellationReason }) },
  );
  return res.data;
}

export async function deleteAdminOrder(id: string) {
  await adminFetch(`/admin/orders/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Users
export async function fetchAdminUsers(q?: string) {
  const res = await adminFetch<{ success: boolean; data: unknown[] }>(
    `/admin/users${q ? `?q=${encodeURIComponent(q)}` : ""}`,
  );
  return res.data;
}

export async function fetchAdminUser(id: string) {
  const res = await adminFetch<{ success: boolean; data: { user: unknown; orders: unknown[] } }>(
    `/admin/users/${id}`,
  );
  return res.data;
}

export async function setAdminUserActive(id: string, isActive: boolean) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/users/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
  return res.data;
}

export async function fetchAdminUserProfile(id: string) {
  const res = await adminFetch<{ success: boolean; data: Record<string, unknown> }>(
    `/admin/users/${id}/profile`,
  );
  return res.data;
}

export async function fetchAdminUserLogins(id: string, limit = 50) {
  const res = await adminFetch<{
    success: boolean;
    data: { logins: unknown[]; total: number };
  }>(`/admin/users/${id}/logins?limit=${limit}`);
  return res.data;
}

export async function banAdminUser(id: string, ban: boolean, banReason?: string) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(`/admin/users/${id}/ban`, {
    method: "PATCH",
    body: JSON.stringify({ ban, banReason }),
  });
  return res.data;
}

export async function deleteAdminUser(id: string) {
  await adminFetch(`/admin/users/${id}`, { method: "DELETE" });
}

// Custom designs
export async function fetchAdminCustomDesigns(status?: string) {
  const res = await adminFetch<{ success: boolean; data: unknown[] }>(
    `/admin/custom-designs${status && status !== "all" ? `?status=${status}` : ""}`,
  );
  return res.data;
}

export async function updateAdminCustomDesign(
  id: string,
  payload: {
    status?: string;
    adminNotes?: string;
    quotation?: { amount: number; summary?: string; validUntil?: string };
    notifyCustomer?: boolean;
  },
) {
  const res = await adminFetch<{ success: boolean; data: unknown }>(
    `/admin/custom-designs/${id}/status`,
    { method: "PATCH", body: JSON.stringify(payload) },
  );
  return res.data;
}

// Analytics
export async function fetchAdminAnalytics() {
  const res = await adminFetch<{ success: boolean; data: Record<string, unknown> }>("/admin/analytics");
  return res.data;
}

// Settings
export async function fetchAdminSettings() {
  const res = await adminFetch<{ success: boolean; data: unknown }>("/admin/settings");
  return res.data;
}

export async function saveAdminSettings(payload: Record<string, unknown>) {
  const res = await adminFetch<{ success: boolean; data: unknown }>("/admin/settings", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return res.data;
}

// Notifications
export async function fetchAdminNotifications() {
  const res = await adminFetch<{
    success: boolean;
    data: { notifications: unknown[]; unreadCount: number };
  }>("/admin/notifications");
  return res.data;
}

export async function markAdminNotificationRead(id: string) {
  await adminFetch(`/admin/notifications/${id}/read`, { method: "PATCH" });
}

export async function markAllAdminNotificationsRead() {
  await adminFetch("/admin/notifications/read-all", { method: "PATCH" });
}
