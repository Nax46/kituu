import type { OrderStatus } from "@/types/order";

export const CANCELLATION_REASONS = [
  "Ordered by mistake",
  "Found cheaper elsewhere",
  "Delivery too long",
  "Change of mind",
  "Other",
] as const;

export type CancellationReason = (typeof CANCELLATION_REASONS)[number];

/** Customer may cancel before order is packed or shipped. */
export function canCancelOrder(status: OrderStatus): boolean {
  return status === "pending" || status === "confirmed" || status === "processing";
}
