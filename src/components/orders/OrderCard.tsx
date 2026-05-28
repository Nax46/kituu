import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Truck,
  MapPin,
  ChevronDown,
  ChevronUp,
  XCircle,
  CheckCircle2,
  Circle,
  Loader2,
  Copy,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { authFetch } from "@/lib/api";
import {
  type UserOrder,
  STATUS_LABELS,
  STATUS_STYLES,
  formatOrderDate,
  formatDeliveryDate,
} from "@/lib/orders";
import { cn } from "@/lib/utils";

interface OrderCardProps {
  order: UserOrder;
  onUpdated: (order: UserOrder) => void;
}

const OrderCard = ({ order, onUpdated }: OrderCardProps) => {
  const [expanded, setExpanded] = useState(false);
  const [showTrack, setShowTrack] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const statusLabel = STATUS_LABELS[order.status] || order.status;
  const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
  const timeline = order.timeline || [];

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const res = (await authFetch(`/user-orders/${order._id}/cancel`, {
        method: "POST",
        body: JSON.stringify({ reason: "Cancelled by customer" }),
      })) as { success?: boolean; data?: UserOrder; message?: string };
      if (res.data) onUpdated(res.data);
      toast.success(res.message || "Order cancelled");
      setShowCancelConfirm(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel order");
    } finally {
      setCancelling(false);
    }
  };

  const copyTracking = () => {
    if (!order.trackingId) return;
    navigator.clipboard.writeText(order.trackingId);
    toast.success("Tracking ID copied");
  };

  return (
    <article className="rounded-2xl border border-[#8b1a1a]/12 bg-white shadow-[0_8px_28px_rgba(139,26,26,0.06)] overflow-hidden">
      {/* Header — Flipkart style */}
      <div className="flex flex-wrap items-start justify-between gap-3 px-4 sm:px-5 py-4 bg-gradient-to-r from-[#fffaf8] to-white border-b border-[#8b1a1a]/8">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[#8b1a1a]/50 font-semibold">
            Order #{order.orderNumber}
          </p>
          <p className="font-body text-xs text-muted-foreground mt-0.5">
            Placed on {formatOrderDate(order.createdAt)}
          </p>
        </div>
        <div className="text-right">
          <span
            className={cn(
              "inline-block text-[10px] font-bold uppercase px-2.5 py-1 rounded-full border",
              statusStyle
            )}
          >
            {statusLabel}
          </span>
          <p className="font-display text-lg font-bold text-[#8b1a1a] mt-1.5">
            ₹{order.totalAmount.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Progress stepper */}
      {order.status !== "cancelled" && timeline.length > 0 && (
        <div className="px-4 sm:px-5 py-4 border-b border-[#8b1a1a]/8">
          <div className="flex items-center justify-between gap-1">
            {timeline.map((step, i) => (
              <div key={step.key} className="flex flex-1 flex-col items-center relative">
                {i < timeline.length - 1 && (
                  <div
                    className={cn(
                      "absolute top-3 left-[50%] w-full h-0.5 -z-0",
                      step.completed ? "bg-[#8b1a1a]" : "bg-[#8b1a1a]/15"
                    )}
                  />
                )}
                <div
                  className={cn(
                    "relative z-10 w-6 h-6 rounded-full flex items-center justify-center border-2",
                    step.completed
                      ? "bg-[#8b1a1a] border-[#8b1a1a] text-white"
                      : "bg-white border-[#8b1a1a]/20 text-[#8b1a1a]/30"
                  )}
                >
                  {step.completed ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3 h-3" />
                  )}
                </div>
                <p
                  className={cn(
                    "text-[9px] sm:text-[10px] text-center mt-1.5 font-medium leading-tight max-w-[72px]",
                    step.active ? "text-[#8b1a1a]" : "text-muted-foreground"
                  )}
                >
                  {step.label}
                </p>
              </div>
            ))}
          </div>
          {order.estimatedDelivery && order.status !== "delivered" && (
            <p className="text-[11px] text-center text-muted-foreground mt-3 font-body">
              Delivery by {formatDeliveryDate(order.estimatedDelivery)}
            </p>
          )}
        </div>
      )}

      {order.status === "cancelled" && (
        <div className="mx-4 sm:mx-5 mt-4 px-3 py-2 rounded-lg bg-red-50 border border-red-100 text-xs text-red-700 font-body">
          {order.cancelReason || "This order was cancelled."}
        </div>
      )}

      {/* Items preview */}
      <div className="px-4 sm:px-5 py-3 space-y-2">
        {(expanded ? order.items : order.items.slice(0, 2)).map((item, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-lg bg-[#F9F7F5] overflow-hidden border border-[#8b1a1a]/10 shrink-0">
              {item.image ? (
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-5 h-5 text-[#8b1a1a]/25" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-body text-sm font-medium text-[#4A2511] line-clamp-2">{item.name}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
            </div>
            <p className="font-body text-sm font-semibold text-[#8b1a1a] shrink-0">
              ₹{(item.price * item.quantity).toLocaleString("en-IN")}
            </p>
          </div>
        ))}
        {order.items.length > 2 && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="text-xs font-semibold text-[#8b1a1a] flex items-center gap-1 hover:underline"
          >
            {expanded ? (
              <>
                Show less <ChevronUp className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                +{order.items.length - 2} more item(s) <ChevronDown className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        )}
      </div>

      {/* Payment & address row */}
      <div className="px-4 sm:px-5 pb-3 flex flex-wrap gap-2 text-[11px] font-body text-muted-foreground">
        <span className="px-2 py-1 rounded-md bg-[#8b1a1a]/5 capitalize">
          {order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online"} · {order.paymentStatus}
        </span>
        {order.shippingAddress?.pincode && (
          <span className="px-2 py-1 rounded-md bg-[#8b1a1a]/5 flex items-center gap-1">
            <MapPin className="w-3 h-3" />
            {order.shippingAddress.city}, {order.shippingAddress.pincode}
          </span>
        )}
      </div>

      {/* Track panel */}
      {showTrack && (
        <div className="mx-4 sm:mx-5 mb-3 p-4 rounded-xl bg-[#fffaf8] border border-[#8b1a1a]/10">
          {order.trackingId && (
            <div className="flex items-center justify-between gap-2 mb-3 pb-3 border-b border-[#8b1a1a]/10">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Tracking ID</p>
                <p className="font-mono text-sm font-semibold text-[#8b1a1a]">{order.trackingId}</p>
                <p className="text-[11px] text-muted-foreground">{order.carrier || "OnCanvas Delivery"}</p>
              </div>
              <button
                type="button"
                onClick={copyTracking}
                className="p-2 rounded-lg border border-[#8b1a1a]/15 hover:bg-white"
                aria-label="Copy tracking ID"
              >
                <Copy className="w-4 h-4 text-[#8b1a1a]" />
              </button>
            </div>
          )}
          <ol className="space-y-3">
            {(order.statusHistory?.length
              ? [...order.statusHistory].reverse()
              : timeline.map((t) => ({
                  status: t.key,
                  label: t.label,
                  at: new Date().toISOString(),
                  note: "",
                }))
            ).map((entry, i) => (
              <li key={i} className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-[#8b1a1a] mt-1.5 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-[#4A2511]">{entry.label || entry.status}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(entry.at).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  {entry.note && <p className="text-[11px] text-[#8b1a1a]/70 mt-0.5">{entry.note}</p>}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Cancel confirm */}
      {showCancelConfirm && (
        <div className="mx-4 sm:mx-5 mb-3 p-4 rounded-xl border border-red-200 bg-red-50">
          <p className="text-sm font-medium text-red-800 mb-3">Cancel this order?</p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={cancelling}
              onClick={handleCancel}
              className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60"
            >
              {cancelling ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Yes, cancel"}
            </button>
            <button
              type="button"
              onClick={() => setShowCancelConfirm(false)}
              className="flex-1 py-2 rounded-lg border border-red-200 text-sm font-semibold text-red-800"
            >
              No
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-2 px-4 sm:px-5 py-4 bg-[#faf8f6] border-t border-[#8b1a1a]/8">
        {order.canTrack !== false && order.status !== "cancelled" && (
          <button
            type="button"
            onClick={() => setShowTrack(!showTrack)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#8b1a1a]/20 text-sm font-semibold text-[#8b1a1a] hover:bg-white"
          >
            <Truck className="w-4 h-4" />
            {showTrack ? "Hide tracking" : "Track order"}
          </button>
        )}
        {order.canCancel && (
          <button
            type="button"
            onClick={() => setShowCancelConfirm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <XCircle className="w-4 h-4" />
            Cancel order
          </button>
        )}
        {order.status === "delivered" && (
          <Link
            to={`/product/${order.items[0]?.productId}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#8b1a1a] text-white text-sm font-semibold hover:bg-[#6c1212]"
          >
            <RotateCcw className="w-4 h-4" />
            Buy again
          </Link>
        )}
      </div>
    </article>
  );
};

export default OrderCard;
