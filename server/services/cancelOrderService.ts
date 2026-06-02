import UserOrder, { type IUserOrder } from '../models/Order';

const NON_CANCELLABLE = new Set(['shipped', 'out_for_delivery', 'delivered', 'cancelled', 'packed']);

export function canCustomerCancel(status: string): boolean {
  return status === 'pending' || status === 'confirmed' || status === 'processing';
}

export async function cancelOrderDocument(
  order: IUserOrder,
  options: {
    cancelledBy: 'customer' | 'admin';
    cancellationReason: string;
    refundStatus?: 'none' | 'pending' | 'processed';
  }
) {
  if (order.status === 'cancelled') {
    throw new Error('Order is already cancelled');
  }
  if (NON_CANCELLABLE.has(order.status)) {
    throw new Error('This order cannot be cancelled');
  }
  if (options.cancelledBy === 'customer' && !canCustomerCancel(order.status)) {
    throw new Error('This order cannot be cancelled');
  }

  order.status = 'cancelled';
  order.cancelledAt = new Date();
  order.cancelledBy = options.cancelledBy;
  order.cancellationReason = options.cancellationReason.trim() || 'No reason provided';
  order.refundStatus =
    options.refundStatus ||
    (order.paymentStatus === 'paid' ? 'pending' : 'none');

  order.timeline.push({
    status: 'cancelled',
    atISO: new Date(),
    note: options.cancellationReason.trim() || `Cancelled by ${options.cancelledBy}`,
  });

  await order.save();
  return order;
}
