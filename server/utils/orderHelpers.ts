import type { OrderStatus } from '../models/Order';
import { getOrCreateSettings } from '../models/Settings';
import { assignCourierForOrder } from '../services/shippingService';

export function generateOrderId(): string {
  const date = new Date();
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `OC-${ymd.slice(2)}-${rand}`;
}

export async function calculateOrderTotals(items: { price: number; quantity: number }[]) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const settings = await getOrCreateSettings();
  const threshold = Number(settings.freeShippingThreshold) || 0;
  const shippingFee = Number(settings.shippingCharges) || 0;
  const deliveryCharge = subtotal >= threshold ? 0 : shippingFee;
  return { subtotal, deliveryCharge, totalAmount: subtotal + deliveryCharge };
}

export function initialTimeline(status: string, note?: string) {
  return [{ status, atISO: new Date(), note: note || '' }];
}

export async function applyShippingOnStatus(
  orderId: string,
  status: OrderStatus
): Promise<{ trackingId?: string; courierPartner?: string; estimatedDelivery?: Date }> {
  if (status === 'shipped' || status === 'out_for_delivery') {
    const shipping = await assignCourierForOrder(orderId);
    return {
      trackingId: shipping.trackingId,
      courierPartner: shipping.courierPartner,
      estimatedDelivery: shipping.estimatedDelivery,
    };
  }
  return {};
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipped',
  out_for_delivery: 'Out For Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};
