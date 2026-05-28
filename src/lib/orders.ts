export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface OrderTimelineStep {
  key: string;
  label: string;
  completed: boolean;
  active: boolean;
}

export interface StatusHistoryEntry {
  status: string;
  label: string;
  at: string;
  note?: string;
}

export interface ShippingAddress {
  name?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  landmark?: string;
}

export interface UserOrder {
  _id: string;
  orderNumber: string;
  items: OrderItem[];
  totalAmount: number;
  amount?: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  updatedAt?: string;
  trackingId?: string | null;
  carrier?: string;
  estimatedDelivery?: string | null;
  shippingAddress?: ShippingAddress;
  statusHistory?: StatusHistoryEntry[];
  timeline?: OrderTimelineStep[];
  canCancel?: boolean;
  canTrack?: boolean;
  cancelReason?: string;
  cancelledAt?: string;
}

export const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Order Placed",
  processing: "Packed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  confirmed: "bg-blue-100 text-blue-800 border-blue-200",
  processing: "bg-indigo-100 text-indigo-800 border-indigo-200",
  shipped: "bg-purple-100 text-purple-800 border-purple-200",
  delivered: "bg-green-100 text-green-800 border-green-200",
  cancelled: "bg-red-100 text-red-800 border-red-200",
};

export const formatOrderDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export const formatDeliveryDate = (date?: string | null) => {
  if (!date) return "Estimated in 5–7 business days";
  return new Date(date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

/** Flipkart-style cancellation reasons */
export const CANCEL_REASON_OPTIONS = [
  { id: "mistake", label: "Ordered by mistake" },
  { id: "slow_delivery", label: "Expected faster delivery" },
  { id: "better_price", label: "Found a better price elsewhere" },
  { id: "changed_mind", label: "Changed my mind / don't need it anymore" },
  { id: "wrong_address", label: "Wrong delivery address" },
  { id: "duplicate", label: "Duplicate order" },
  { id: "quality_concern", label: "Not sure about product quality" },
  { id: "other", label: "Other reason" },
] as const;

export type CancelReasonId = (typeof CANCEL_REASON_OPTIONS)[number]["id"];

export const buildCancelReasonText = (
  reasonId: CancelReasonId | "",
  otherText: string
): string | null => {
  if (!reasonId) return null;
  const option = CANCEL_REASON_OPTIONS.find((o) => o.id === reasonId);
  if (!option) return null;
  if (reasonId === "other") {
    const detail = otherText.trim();
    if (detail.length < 10) return null;
    return `Other: ${detail}`;
  }
  return option.label;
};
