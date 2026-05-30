import type { AdminOrder, AdminOrderStatus, AdminProduct, AdminUser } from "@/lib/adminMockData";

export function mongoStatusToAdmin(status: string): AdminOrderStatus {
  const key = status.toLowerCase();
  const map: Record<string, AdminOrderStatus> = {
    pending: "Pending",
    confirmed: "Confirmed",
    processing: "Processing",
    packed: "Packed",
    shipped: "Shipped",
    delivered: "Delivered",
    cancelled: "Cancelled",
  };
  return map[key] || "Pending";
}

export function adminStatusToMongo(status: AdminOrderStatus): string {
  return status.toLowerCase();
}

export function mapMongoOrderToAdmin(raw: Record<string, unknown>): AdminOrder {
  const user = raw.userId as Record<string, unknown> | undefined;
  const shipping = raw.shippingAddress as Record<string, unknown> | undefined;
  const items = Array.isArray(raw.items) ? raw.items : [];
  const status = String(raw.status || "pending");

  return {
    id: String(raw.orderId || raw.orderNumber || raw._id),
    customerName: String(user?.name || shipping?.name || "Customer"),
    customerEmail: String(user?.email || ""),
    dateISO: raw.createdAt ? new Date(String(raw.createdAt)).toISOString().slice(0, 10) : "",
    amount: Number(raw.totalAmount) || 0,
    status: mongoStatusToAdmin(status),
    itemCount: items.reduce((sum, it) => sum + (Number((it as { quantity?: number }).quantity) || 0), 0),
    city: String(shipping?.city || ""),
  };
}

export function mapMongoProductToAdmin(raw: Record<string, unknown>): AdminProduct {
  return {
    id: String(raw._id || raw.id),
    name: String(raw.name || ""),
    category: String(raw.category || ""),
    price: Number(raw.price) || 0,
    stock: raw.inStock === false ? 0 : 10,
    image: String(raw.image || ""),
    sales: 0,
  };
}

export function mapMongoUserToAdmin(raw: Record<string, unknown>): AdminUser {
  return {
    id: String(raw._id || raw.id),
    name: String(raw.name || ""),
    email: String(raw.email || raw.mobileNumber || ""),
    status: raw.isActive === false ? "blocked" : "active",
    totalOrders: 0,
    totalSpend: 0,
  };
}
