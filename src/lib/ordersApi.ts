import { authFetch } from "@/lib/api";
import { normalizeOrder, normalizeOrders } from "@/lib/normalizeOrder";
import { queryClient } from "@/lib/queryClient";
import { orderKeys } from "@/lib/orderKeys";
import type { CustomerOrder, OrderTrackingData } from "@/types/order";

export async function createOrder(payload: {
  items: Array<{
    productId: number;
    name: string;
    price: number;
    quantity: number;
    image?: string;
  }>;
  paymentMethod: "cod" | "online";
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shippingAddress?: Record<string, string>;
}) {
  const res = await authFetch("/orders/create", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  const order = normalizeOrder(res.data);
  if (!order) throw new Error("Invalid order response from server");
  const ref = order.orderId || order.orderNumber || order.id;
  if (ref) queryClient.setQueryData(orderKeys.detail(ref), order);
  if (order.id && order.id !== ref) queryClient.setQueryData(orderKeys.detail(order.id), order);
  queryClient.setQueryData<CustomerOrder[]>(orderKeys.list(), (prev) => {
    if (!prev) return [order];
    const exists = prev.some((o) => (o.orderId || o.orderNumber) === (order.orderId || order.orderNumber));
    return exists ? prev : [order, ...prev];
  });
  await queryClient.invalidateQueries({ queryKey: orderKeys.all });
  return order;
}

export async function fetchMyOrders(): Promise<CustomerOrder[]> {
  const res = await authFetch("/orders/my-orders");
  return normalizeOrders(res.data);
}

export async function fetchOrderById(id: string): Promise<CustomerOrder> {
  const res = await authFetch(`/orders/${encodeURIComponent(id)}`);
  const order = normalizeOrder(res.data);
  if (!order) throw new Error("Order not found");
  return order;
}

export async function fetchOrderTracking(id: string) {
  const res = await authFetch(`/orders/tracking/${encodeURIComponent(id)}`);
  return res.data as OrderTrackingData;
}

export async function cancelOrder(id: string, cancellationReason: string) {
  const encoded = encodeURIComponent(id);
  let res: Record<string, unknown>;
  try {
    res = await authFetch(`/orders/${encoded}/cancel`, {
      method: "PATCH",
      body: JSON.stringify({ cancellationReason }),
    });
  } catch {
    res = await authFetch(`/orders/cancel/${encoded}`, {
      method: "PUT",
      body: JSON.stringify({ cancellationReason }),
    });
  }
  const order = normalizeOrder(res.data);
  if (!order) throw new Error("Invalid order response");
  const ref = order.orderId || order.orderNumber || order.id;
  if (ref) queryClient.setQueryData(orderKeys.detail(ref), order);
  queryClient.setQueryData<CustomerOrder[]>(orderKeys.list(), (prev) =>
    prev?.map((o) =>
      (o.orderId || o.orderNumber || o._id) === (order.orderId || order.orderNumber || order._id) ? order : o,
    ),
  );
  await queryClient.invalidateQueries({ queryKey: orderKeys.all });
  return order;
}

export async function reorder(orderId: string) {
  const res = await authFetch("/orders/reorder", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
  const order = normalizeOrder(res.data);
  if (!order) throw new Error("Invalid order response");
  await queryClient.invalidateQueries({ queryKey: orderKeys.all });
  return order;
}
