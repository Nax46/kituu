import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Download, Loader2, MapPin, Phone, RefreshCw, Truck } from "lucide-react";
import { cancelOrder } from "@/lib/ordersApi";
import { useOrderDetail } from "@/hooks/useOrdersQuery";
import { useQueryClient } from "@tanstack/react-query";
import { orderKeys } from "@/lib/orderKeys";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/orders/OrderStatusBadge";
import OrderTimeline from "@/components/orders/OrderTimeline";
import OrderProgressTracker from "@/components/orders/OrderProgressTracker";
import OrderItemsTable from "@/components/orders/OrderItemsTable";
import OrderCancellationInfo from "@/components/orders/OrderCancellationInfo";
import CancelOrderDialog from "@/components/orders/CancelOrderDialog";
import { canCancelOrder } from "@/lib/orderCancellation";
import { toast } from "sonner";
import { downloadCustomerInvoice } from "@/lib/orderDocuments";

interface AccountOrderDetailProps {
  orderId: string;
  view?: string | null;
  onBack: () => void;
}

export default function AccountOrderDetail({ orderId, view, onBack }: AccountOrderDetailProps) {
  const queryClient = useQueryClient();
  const { data: order, isLoading, isError, error, refetch, isFetching } = useOrderDetail(orderId);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);

  const orderRef = order?.orderId || order?.orderNumber || orderId;
  const isTrackView = view === "track";

  useEffect(() => {
    if (isTrackView && order && trackRef.current) {
      trackRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [isTrackView, order]);

  const handleCancel = async (cancellationReason: string) => {
    if (!orderRef) return;
    const updated = await cancelOrder(orderRef, cancellationReason);
    queryClient.setQueryData(orderKeys.detail(orderId), updated);
    toast.success("Order cancelled successfully");
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError && !order) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-8 text-center">
        <p className="font-body text-muted-foreground">
          {error instanceof Error ? error.message : "Order not found."}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          >
            <RefreshCw className="w-4 h-4" /> Retry
          </button>
          <button type="button" onClick={onBack} className="text-sm font-semibold text-primary">
            Back to orders
          </button>
        </div>
      </div>
    );
  }

  if (!order) return null;

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-body font-semibold text-primary hover:underline"
      >
        <ChevronLeft className="w-4 h-4" /> All orders
      </button>

      {isFetching && !isLoading ? (
        <p className="text-xs text-center text-muted-foreground font-body">Updating…</p>
      ) : null}

      <div className="rounded-2xl border border-border/60 bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-body">Order ID</p>
            <p className="font-display text-xl font-medium text-foreground break-all">{orderRef}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      <div ref={trackRef}>
        <OrderProgressTracker order={order} />
      </div>

      <OrderCancellationInfo order={order} />
      <OrderItemsTable order={order} />
      <OrderTimeline order={order} />

      <div className="rounded-2xl border border-border/60 bg-card p-4 sm:p-5 space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-body">Delivery</p>
        <div className="flex items-start gap-2 text-sm font-body text-muted-foreground">
          <MapPin className="w-4 h-4 text-primary/45 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-foreground">{order.shippingAddress?.name ?? "—"}</p>
            <p>{order.shippingAddress?.address ?? "—"}</p>
            <p>
              {order.shippingAddress?.city ?? ""}, {order.shippingAddress?.state ?? ""}{" "}
              {order.shippingAddress?.pincode ?? ""}
            </p>
          </div>
        </div>
        {order.shippingAddress?.mobile ? (
          <p className="flex items-center gap-2 text-sm font-body text-muted-foreground">
            <Phone className="w-4 h-4 text-primary/45" />
            {order.shippingAddress.mobile}
          </p>
        ) : null}
        {order.trackingId ? (
          <p className="flex items-center gap-2 text-sm font-body text-muted-foreground">
            <Truck className="w-4 h-4 text-primary/45" />
            {order.courierPartner ? `${order.courierPartner}: ` : ""}
            {order.trackingId}
          </p>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {order.status === "delivered" ? (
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-primary/20 text-primary text-sm font-body font-semibold hover:bg-primary/5 disabled:opacity-60"
          >
            {downloadingInvoice ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Download Invoice
          </button>
        ) : null}
        {canCancelOrder(order.status) ? (
          <button
            type="button"
            onClick={() => setCancelOpen(true)}
            className="px-5 py-2.5 rounded-xl border border-rose-500/25 text-rose-700 text-sm font-body font-semibold hover:bg-rose-500/5"
          >
            Cancel order
          </button>
        ) : null}
      </div>

      <CancelOrderDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        orderRef={orderRef}
        onConfirm={handleCancel}
      />
    </div>
  );
}
