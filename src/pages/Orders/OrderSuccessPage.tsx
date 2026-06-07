import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, ChevronRight, Loader2, Package } from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import { getPageMeta } from "@/config/pageRegistry";
import { fetchOrderById } from "@/lib/ordersApi";
import { prefetchMyOrders } from "@/hooks/useOrdersQuery";
import { queryClient } from "@/lib/queryClient";
import { orderKeys } from "@/lib/orderKeys";
import { accountOrdersUrl } from "@/lib/accountRoutes";
import type { CustomerOrder } from "@/types/order";
import OrderItemsTable from "@/components/orders/OrderItemsTable";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/orders/OrderStatusBadge";

const meta = getPageMeta("/order-success");

async function loadOrderWithRetry(orderId: string, attempts = 4): Promise<CustomerOrder | null> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const order = await fetchOrderById(orderId);
      const ref = order.orderId || order.orderNumber || order.id;
      if (ref) queryClient.setQueryData(orderKeys.detail(ref), order);
      if (order.id && order.id !== ref) queryClient.setQueryData(orderKeys.detail(order.id), order);
      return order;
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) {
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    }
  }
  console.warn("Order success load failed:", lastError);
  return null;
}

export default function OrderSuccessPage() {
  const [params] = useSearchParams();
  const orderId = params.get("orderId") ?? "";
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [loading, setLoading] = useState(Boolean(orderId));

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    void prefetchMyOrders();
    loadOrderWithRetry(orderId)
      .then((data) => {
        if (!cancelled) setOrder(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <PageLayout meta={meta}>
      <div className="max-w-4xl mx-auto">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#8b1a1a]" />
          </div>
        ) : (
          <div className="rounded-3xl border border-[#8b1a1a]/12 bg-white shadow-[0_20px_70px_rgba(139,26,26,0.10)] overflow-hidden">
            <div className="p-6 sm:p-10 bg-gradient-to-br from-[#8b1a1a]/10 via-transparent to-transparent">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-700" />
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#8b1a1a] italic">
                    Thank you — your order is confirmed
                  </h1>
                  {orderId && (
                    <p className="mt-3 inline-flex items-center gap-2 font-body text-xs text-[#4A2511]/60">
                      <Package className="w-4 h-4" /> Order ID
                      <span className="order-code">{orderId}</span>
                    </p>
                  )}
                  {order && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {order && (
              <div className="p-4 sm:p-8 space-y-4">
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#8b1a1a]/10 bg-[#FDF9F6] p-4">
                    <p className="text-xs uppercase text-[#8b1a1a]/55">Payment</p>
                    <p className="mt-1 font-semibold">{order.paymentStatus === "paid" ? "Paid" : "Pending"}</p>
                  </div>
                  <div className="rounded-2xl border border-[#8b1a1a]/10 bg-[#FDF9F6] p-4">
                    <p className="text-xs uppercase text-[#8b1a1a]/55">Total</p>
                    <p className="mt-1 font-numeric font-bold text-[#8b1a1a]">
                      ₹{order.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#8b1a1a]/10 bg-[#FDF9F6] p-4">
                    <p className="text-xs uppercase text-[#8b1a1a]/55">Estimated delivery</p>
                    <p className="mt-1 font-semibold">
                      {order.estimatedDelivery
                        ? new Date(order.estimatedDelivery).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })
                        : "3–7 business days"}
                    </p>
                  </div>
                </div>
                <OrderItemsTable order={order} />
                <div className="rounded-2xl border border-[#8b1a1a]/10 bg-[#FDF9F6] p-4 text-sm font-body text-[#4A2511]/75">
                  <p className="font-semibold text-[#4A2511] mb-1">Shipping to</p>
                  <p>{order.shippingAddress.name}</p>
                  <p>{order.shippingAddress.address}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
                  </p>
                </div>
              </div>
            )}

            <div className="p-4 sm:p-8 pt-0 grid gap-2 sm:grid-cols-2">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-xl bg-[#8b1a1a] px-6 py-3 text-sm font-semibold text-white"
              >
                Continue Shopping
              </Link>
              <Link
                to="/account?tab=orders"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#8b1a1a]/18 px-6 py-3 text-sm font-semibold text-[#8b1a1a]"
              >
                Go To My Orders <ChevronRight className="w-4 h-4" />
              </Link>
              {orderId ? (
                <Link
                  to={accountOrdersUrl(orderId)}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-xl border border-[#8b1a1a]/10 px-6 py-2.5 text-sm font-semibold text-[#8b1a1a]/75 hover:text-[#8b1a1a]"
                >
                  View full order details <ChevronRight className="w-4 h-4" />
                </Link>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
