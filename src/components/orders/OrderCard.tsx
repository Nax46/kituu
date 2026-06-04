import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  Download,
  Eye,
  Loader2,
  MapPin,
  Package,
  Truck,
  XCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import type { CustomerOrder } from "@/types/order";
import { OrderStatusBadge, PaymentStatusBadge } from "./OrderStatusBadge";
import OrderProgressTracker from "./OrderProgressTracker";
import CancelOrderDialog from "./CancelOrderDialog";
import { canCancelOrder } from "@/lib/orderCancellation";
import { cancelOrder } from "@/lib/ordersApi";
import { downloadCustomerInvoice } from "@/lib/orderDocuments";
import { accountOrdersUrl } from "@/lib/accountRoutes";
import { cn } from "@/lib/utils";

export default function OrderCard({
  order,
  className,
  onViewDetails,
  onTrackOrder,
}: {
  order: CustomerOrder;
  className?: string;
  onViewDetails?: (orderId: string) => void;
  onTrackOrder?: (orderId: string) => void;
}) {
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const [localStatus, setLocalStatus] = useState(order.status);

  const items = Array.isArray(order.items) ? order.items : [];
  const firstItem = items[0];
  const orderRef = order.orderId || order.orderNumber || order._id;
  const status = localStatus;

  const placedLabel = (() => {
    const d = new Date(order.createdAt);
    return Number.isNaN(d.getTime())
      ? "—"
      : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  })();

  const paymentLabel = order.paymentMethod === "cod" ? "Cash on Delivery" : "Paid Online";
  const addressLine = [
    order.shippingAddress?.address,
    order.shippingAddress?.city,
    order.shippingAddress?.state,
    order.shippingAddress?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const handleCancel = async (reason: string) => {
    setCancelling(true);
    try {
      const updated = await cancelOrder(orderRef, reason);
      setLocalStatus(updated.status);
      toast.success("Order cancelled successfully");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "rounded-2xl border border-[#8b1a1a]/10 bg-white overflow-hidden shadow-[0_10px_30px_rgba(139,26,26,0.06)] hover:border-[#8b1a1a]/18 transition-colors",
          className,
        )}
      >
        {/* Header row */}
        <div className="p-4 sm:p-5 border-b border-[#8b1a1a]/8 bg-gradient-to-r from-[#FDF9F6] to-white">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-body text-[10px] uppercase tracking-[0.2em] text-[#8b1a1a]/55">Order ID</p>
              <p className="font-display text-lg font-bold text-[#4A2511] truncate">{orderRef}</p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-body text-[#4A2511]/65">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#8b1a1a]/45" /> {placedLabel}
                </span>
                <span className="font-numeric font-bold text-[#8b1a1a] text-sm">
                  ₹{(order.totalAmount ?? 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <OrderStatusBadge status={status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* Product + meta */}
          <div className="flex gap-3">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#F9F7F5] border border-[#8b1a1a]/10 shrink-0">
              {firstItem?.image ? (
                <img src={firstItem.image} alt={firstItem.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Package className="w-6 h-6 text-[#8b1a1a]/20" />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              {firstItem ? (
                <>
                  <p className="font-body text-sm font-semibold text-[#4A2511] line-clamp-2">{firstItem.name}</p>
                  <p className="text-xs text-[#4A2511]/60 font-body mt-0.5">Qty: {firstItem.quantity}</p>
                  {items.length > 1 ? (
                    <p className="text-[11px] text-[#8b1a1a]/55 font-body mt-1">+{items.length - 1} more item(s)</p>
                  ) : null}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">No items</p>
              )}
              <p className="mt-2 text-xs font-body text-[#4A2511]/70">
                <span className="font-semibold">Payment:</span> {paymentLabel}
              </p>
            </div>
          </div>

          {/* Delivery address */}
          {addressLine ? (
            <div className="flex items-start gap-2 rounded-xl border border-[#8b1a1a]/8 bg-[#FDF9F6] p-3">
              <MapPin className="w-4 h-4 text-[#8b1a1a]/45 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-wider text-[#8b1a1a]/55 font-body">Delivery Address</p>
                <p className="text-xs font-body text-[#4A2511]/80 mt-0.5 line-clamp-2">
                  {order.shippingAddress?.name ? `${order.shippingAddress.name} · ` : ""}
                  {addressLine}
                </p>
              </div>
            </div>
          ) : null}

          {/* Timeline */}
          <OrderProgressTracker order={{ ...order, status }} compact />

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-1">
            {onTrackOrder ? (
              <button
                type="button"
                onClick={() => onTrackOrder(orderRef)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-xs font-body font-semibold text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
              >
                <Truck className="w-3.5 h-3.5" /> Track Order
              </button>
            ) : (
              <Link
                to={accountOrdersUrl(orderRef, "track")}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-xs font-body font-semibold text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
              >
                <Truck className="w-3.5 h-3.5" /> Track Order
              </Link>
            )}
            {onViewDetails ? (
              <button
                type="button"
                onClick={() => onViewDetails(orderRef)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-xs font-body font-semibold text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
              >
                <Eye className="w-3.5 h-3.5" /> View Details
              </button>
            ) : (
              <Link
                to={accountOrdersUrl(orderRef)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-xs font-body font-semibold text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
              >
                <Eye className="w-3.5 h-3.5" /> View Details
              </Link>
            )}
            {status === "delivered" ? (
              <button
                type="button"
                disabled={downloadingInvoice}
                onClick={async () => {
                  setDownloadingInvoice(true);
                  try {
                    await downloadCustomerInvoice(orderRef);
                    toast.success("Invoice downloaded");
                  } catch (e) {
                    toast.error(e instanceof Error ? e.message : "Could not download invoice");
                  } finally {
                    setDownloadingInvoice(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-xs font-body font-semibold text-[#8b1a1a] hover:bg-[#8b1a1a]/5 disabled:opacity-60"
              >
                {downloadingInvoice ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Download className="w-3.5 h-3.5" />
                )}{" "}
                Download Invoice
              </button>
            ) : null}
            {canCancelOrder(status) ? (
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setCancelOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-white px-3 py-2 text-xs font-body font-semibold text-rose-700 hover:bg-rose-500/5 disabled:opacity-60"
              >
                {cancelling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <XCircle className="w-3.5 h-3.5" />}
                Cancel Order
              </button>
            ) : null}
          </div>
        </div>
      </motion.div>

      <CancelOrderDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        orderRef={orderRef}
        onConfirm={handleCancel}
      />
    </>
  );
}
