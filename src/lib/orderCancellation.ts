import type { OrderStatus } from "@/types/order";

export const CANCELLATION_REASONS = [
  "Ordered by mistake",
  "Found a better price",
  "Delivery taking too long",
  "Changed my mind",
  "Wrong item or quantity",
  "Other",
] as const;

export type CancellationReason = (typeof CANCELLATION_REASONS)[number];

/** Customer may cancel before shipment (pending or processing only). */
export function canCancelOrder(status: OrderStatus): boolean {
  return status === "pending" || status === "processing";
}
