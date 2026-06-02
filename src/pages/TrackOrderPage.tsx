import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2, Package } from "lucide-react";
import { fetchPublicOrderTrack } from "@/lib/orderDocuments";
import OrderTimeline from "@/components/orders/OrderTimeline";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import type { OrderStatus } from "@/types/order";

export default function TrackOrderPage() {
  const { orderId } = useParams();
  const [data, setData] = useState<Awaited<ReturnType<typeof fetchPublicOrderTrack>> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) return;
    setLoading(true);
    void fetchPublicOrderTrack(orderId)
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Order not found"))
      .finally(() => setLoading(false));
  }, [orderId]);

  const deliveryLabel = data?.deliveryDate
    ? new Date(data.deliveryDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen bg-[#FDF9F6] py-10 px-4">
      <div className="max-w-lg mx-auto">
        <Link to="/" className="text-sm text-[#8b1a1a] hover:underline font-body">
          ← OnCanvas Home
        </Link>

        <div className="mt-6 rounded-2xl border border-[#8b1a1a]/12 bg-white p-6 shadow-lg">
          <div className="flex items-center gap-3 mb-4">
            <Package className="w-8 h-8 text-[#8b1a1a]" />
            <div>
              <p className="text-[10px] uppercase tracking-wider text-[#8b1a1a]/55 font-body">
                Order Tracking
              </p>
              <h1 className="font-display text-xl font-bold text-[#4A2511]">{orderId}</h1>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#8b1a1a]" />
            </div>
          ) : error ? (
            <p className="text-sm text-rose-700 font-body">{error}</p>
          ) : data ? (
            <div className="space-y-5">
              <OrderStatusBadge status={data.status as OrderStatus} />

              {deliveryLabel ? (
                <p className="text-sm font-body text-[#4A2511]/80">
                  <span className="font-semibold">Delivered on:</span> {deliveryLabel}
                </p>
              ) : null}

              <div>
                <p className="text-xs uppercase tracking-wider text-[#8b1a1a]/55 font-body mb-2">
                  Products
                </p>
                <ul className="space-y-2">
                  {data.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex justify-between text-sm font-body border-b border-[#8b1a1a]/8 pb-2"
                    >
                      <span className="text-[#4A2511]">
                        {item.name} × {item.quantity}
                      </span>
                      <span className="text-[#8b1a1a] font-semibold">
                        ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-[#8b1a1a]/55 font-body mb-2">
                  Status timeline
                </p>
                <OrderTimeline
                  order={{
                    _id: data.orderId,
                    orderId: data.orderId,
                    orderNumber: data.orderId,
                    items: data.items.map((i, idx) => ({
                      productId: idx,
                      name: i.name,
                      price: i.price,
                      quantity: i.quantity,
                    })),
                    totalAmount: data.totalAmount,
                    status: data.status as OrderStatus,
                    paymentMethod: "online",
                    paymentStatus: "paid",
                    shippingAddress: {
                      name: "",
                      mobile: "",
                      address: "",
                      city: data.shippingAddress.city,
                      state: data.shippingAddress.state,
                      pincode: data.shippingAddress.pincode,
                    },
                    timeline: data.timeline,
                    createdAt: data.timeline[0]?.atISO || new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  }}
                />
              </div>

              <p className="text-sm font-display font-bold text-[#8b1a1a] text-right">
                Total: ₹{data.totalAmount.toLocaleString("en-IN")}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
