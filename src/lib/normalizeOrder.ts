import type { CustomerOrder, OrderItem, OrderStatus, OrderTimelineEvent, PaymentStatus } from "@/types/order";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES: PaymentStatus[] = ["pending", "paid", "failed", "refunded"];

function asString(value: unknown, fallback = ""): string {
  if (value == null) return fallback;
  return String(value);
}

function asNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeStatus(value: unknown): OrderStatus {
  const s = asString(value, "pending").toLowerCase() as OrderStatus;
  return ORDER_STATUSES.includes(s) ? s : "pending";
}

function normalizePaymentStatus(value: unknown): PaymentStatus {
  const s = asString(value, "pending").toLowerCase() as PaymentStatus;
  return PAYMENT_STATUSES.includes(s) ? s : "pending";
}

function normalizeItem(raw: unknown): OrderItem | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const name = asString(o.name);
  if (!name) return null;
  return {
    productId: asNumber(o.productId),
    name,
    price: asNumber(o.price),
    quantity: Math.max(1, asNumber(o.quantity, 1)),
    image: asString(o.image) || undefined,
  };
}

function normalizeTimeline(raw: unknown): OrderTimelineEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (!entry || typeof entry !== "object") return null;
      const e = entry as Record<string, unknown>;
      const status = asString(e.status);
      const at = e.atISO ?? e.at ?? e.createdAt;
      if (!status || !at) return null;
      return {
        status,
        atISO: new Date(asString(at)).toISOString(),
        note: asString(e.note) || undefined,
      };
    })
    .filter((e): e is OrderTimelineEvent => e !== null);
}

/** Coerce API / Mongo documents into a safe CustomerOrder shape. */
export function normalizeOrder(raw: unknown): CustomerOrder | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;

  const _id = asString(o._id ?? o.id);
  const orderId = asString(o.orderId ?? o.orderNumber);
  const orderNumber = asString(o.orderNumber ?? o.orderId);
  if (!_id && !orderId && !orderNumber) return null;

  const items = (Array.isArray(o.items) ? o.items : [])
    .map(normalizeItem)
    .filter((item): item is OrderItem => item !== null);

  const createdAtRaw = o.createdAt ?? o.created_at;
  const updatedAtRaw = o.updatedAt ?? o.updated_at;
  const createdAt = createdAtRaw ? new Date(asString(createdAtRaw)).toISOString() : new Date().toISOString();
  const updatedAt = updatedAtRaw ? new Date(asString(updatedAtRaw)).toISOString() : createdAt;

  const shipping = (o.shippingAddress ?? o.shipping_address) as Record<string, unknown> | undefined;

  return {
    _id: _id || orderId || orderNumber,
    orderId: orderId || orderNumber,
    orderNumber: orderNumber || orderId,
    items,
    totalAmount: asNumber(o.totalAmount ?? o.total),
    status: normalizeStatus(o.status),
    paymentMethod: asString(o.paymentMethod) === "online" ? "online" : "cod",
    paymentStatus: normalizePaymentStatus(o.paymentStatus),
    shippingAddress: {
      name: asString(shipping?.name, "—"),
      mobile: asString(shipping?.mobile, "—"),
      address: asString(shipping?.address, "—"),
      city: asString(shipping?.city, "—"),
      state: asString(shipping?.state, ""),
      pincode: asString(shipping?.pincode, "—"),
      landmark: asString(shipping?.landmark) || undefined,
    },
    trackingId: asString(o.trackingId) || undefined,
    courierPartner: asString(o.courierPartner) || undefined,
    estimatedDelivery: o.estimatedDelivery
      ? new Date(asString(o.estimatedDelivery)).toISOString()
      : undefined,
    timeline: normalizeTimeline(o.timeline),
    createdAt,
    updatedAt,
    cancelledAt: o.cancelledAt ? new Date(asString(o.cancelledAt)).toISOString() : undefined,
    cancelledBy:
      o.cancelledBy === "admin" || o.cancelledBy === "customer"
        ? o.cancelledBy
        : undefined,
    cancellationReason: asString(o.cancellationReason) || undefined,
    refundStatus:
      o.refundStatus === "pending" || o.refundStatus === "processed"
        ? o.refundStatus
        : o.refundStatus === "none"
          ? "none"
          : undefined,
  };
}

export function normalizeOrders(raw: unknown): CustomerOrder[] {
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeOrder).filter((o): o is CustomerOrder => o !== null);
}
