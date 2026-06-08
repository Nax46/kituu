import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FileText, Loader2, Package, Printer } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminOrder, updateAdminOrderStatus } from "@/lib/adminApi";
import {
import { cancelAdminOrder, fetchAdminOrder, updateAdminOrderStatus } from "@/lib/adminApi";
import {
  downloadAdminInvoice,
  downloadAdminShippingLabel,
  generateAdminInvoice,
  generateAdminShippingLabel,
  printAdminInvoice,
  printAdminShippingLabel,
  viewAdminInvoice,
  viewAdminShippingLabel,
} from "@/lib/orderDocuments";
import {
  ADMIN_BTN_OUTLINE,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_TEXT_LABEL,
  ORDER_STATUSES,
} from "@/lib/adminUi";
  ADMIN_LABEL,
  ADMIN_TEXT_LABEL,
  ORDER_STATUSES,
  resolveMediaUrl,
} from "@/lib/adminUi";
import { CANCELLATION_REASONS } from "@/lib/orderCancellation";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const TIMELINE_STEPS = [
  { key: "pending", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "processing", label: "Processing" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

const NON_CANCEL_ADMIN = new Set(["packed", "shipped", "out_for_delivery", "delivered", "cancelled", "refunded"]);

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState(CANCELLATION_REASONS[0]);
  const [cancelCustom, setCancelCustom] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [docBusy, setDocBusy] = useState<string | null>(null);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = (await fetchAdminOrder(id)) as Record<string, unknown>;
      setOrder(data);
      setStatus(String(data.status || ""));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load order");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [id]);

  const saveStatus = async () => {
    if (!id || !status) return;
    try {
      await updateAdminOrderStatus(id, status);
      toast.success("Status updated");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  const submitCancel = async () => {
    if (!id) return;
    const reason = cancelReason === "Other" ? cancelCustom.trim() : cancelReason;
    if (!reason) {
      toast.error("Cancellation reason is required");
      return;
    }
    setCancelling(true);
    try {
      await cancelAdminOrder(id, reason);
      toast.success("Order cancelled");
      setCancelOpen(false);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Cancel failed");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!order) return <p className="text-red-600 font-body">Order not found</p>;
  if (!order) return <p className="text-destructive">Order not found</p>;

  const shipping = (order.shippingAddress || {}) as Record<string, string>;
  const items = (order.items || []) as Array<Record<string, unknown>>;
  const timeline = (order.timeline || order.statusHistory || []) as Array<{
    status: string;
    atISO?: string;
    at?: string;
    note?: string;
    label?: string;
  }>;
  const user = order.userId as Record<string, string> | undefined;
  const orderStatus = String(order.status);
  const canCancel = !NON_CANCEL_ADMIN.has(orderStatus);
  const orderRef = String(order.orderId || id);

  const runDocAction = async (key: string, fn: () => Promise<void>) => {
    setDocBusy(key);
    try {
      await fn();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed");
    } finally {
      setDocBusy(null);
    }
  };

  const reachedIndex = TIMELINE_STEPS.findIndex((s) => s.key === orderStatus);

  return (
    <div className="space-y-4 max-w-4xl">
      <Link to="/admin/orders" className="text-sm text-[#8b1a1a] hover:underline font-body">
        ← Back to orders
      </Link>
      <h1 className={ADMIN_HEADING}>Order {String(order.orderNumber || order.orderId || id)}</h1>

      <div className={`${ADMIN_CARD} grid gap-4 sm:grid-cols-2`}>
        <div>
          <p className={ADMIN_TEXT_LABEL}>Customer</p>
          <p className="text-[#4A2511] mt-1 font-medium">{shipping.name || user?.name}</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="text-sm text-muted-foreground">{shipping.mobile || shipping.phone}</p>
        </div>
        <div>
          <p className={ADMIN_TEXT_LABEL}>Payment</p>
          <p className="text-[#4A2511] mt-1 capitalize font-medium">
            {String(order.paymentMethod)} · {String(order.paymentStatus)}
          </p>
          <p className="text-lg text-[#8b1a1a] font-semibold mt-1">
      <Link to="/admin/orders" className="text-sm text-primary hover:underline">
        ← Back to orders
      </Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-body">Order ID</p>
          <span className="order-code mt-1">{String(order.orderId || id)}</span>
        </div>
        {canCancel ? (
          <button type="button" onClick={() => setCancelOpen(true)} className={ADMIN_BTN_OUTLINE}>
            Cancel order
          </button>
        ) : null}
      </div>

      {orderStatus === "cancelled" ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <p className="font-semibold text-destructive">Cancelled</p>
          <p className="text-sm text-destructive/80 mt-1 font-body">
            Reason: {String(order.cancellationReason || "—")}
          </p>
          <p className="text-xs text-muted-foreground mt-1 font-body">
            {order.cancelledAt
              ? new Date(String(order.cancelledAt)).toLocaleString("en-IN")
              : ""}
            {order.cancelledBy ? ` · by ${String(order.cancelledBy)}` : ""}
          </p>
        </div>
      ) : null}

      <div className={`${ADMIN_CARD} grid gap-4 sm:grid-cols-2`}>
        <div>
          <p className={`${ADMIN_TEXT_LABEL} uppercase tracking-wider`}>Customer</p>
          <p className="text-foreground mt-1">{shipping.name || user?.name}</p>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <p className="text-sm text-muted-foreground">{shipping.mobile}</p>
        </div>
        <div>
          <p className={`${ADMIN_TEXT_LABEL} uppercase tracking-wider`}>Payment</p>
          <p className="text-foreground mt-1 capitalize">
            {String(order.paymentMethod)} · {String(order.paymentStatus)}
          </p>
          <p className="text-lg text-primary font-semibold mt-1">
            ₹{Number(order.totalAmount).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className={`${ADMIN_TEXT_LABEL} mb-2`}>Shipping address</p>
        <p className="text-sm text-[#4A2511] font-body">
        <p className={`${ADMIN_LABEL} uppercase mb-2 tracking-wider`}>Shipping address</p>
        <p className={`${ADMIN_TEXT_LABEL} uppercase mb-2 tracking-wider`}>Shipping address</p>
        <p className="text-sm text-foreground font-body">
          {shipping.address}, {shipping.city}, {shipping.state} {shipping.pincode}
        </p>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-[#4A2511] mb-3">Items</p>
        <div className="space-y-2">
          {items.map((it, i) => (
            <div key={i} className="flex justify-between text-sm border-b border-[#8b1a1a]/10 pb-2 text-[#4A2511]">
              <span>
                {String(it.name)} × {Number(it.quantity)}
              </span>
              <span className="text-[#8b1a1a] font-medium">₹{Number(it.price).toLocaleString("en-IN")}</span>
        <p className="font-semibold text-foreground mb-3">Products</p>
        <div className="space-y-3">
          {items.map((it, i) => (
            <div
              key={i}
              className="flex items-center gap-3 border-b border-border/60 pb-3 font-body last:border-0 last:pb-0"
            >
              {it.image ? (
                <img
                  src={resolveMediaUrl(String(it.image))}
                  alt={String(it.name)}
                  className="h-14 w-14 rounded-lg object-cover bg-muted shrink-0"
                />
              ) : (
                <div className="h-14 w-14 rounded-lg bg-muted shrink-0 flex items-center justify-center">
                  <Package className="w-5 h-5 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-foreground truncate">{String(it.name)}</p>
                <p className="text-xs text-muted-foreground">Qty {Number(it.quantity)}</p>
              </div>
              <span className="text-sm text-primary font-medium shrink-0">
                ₹{Number(it.price).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-[#4A2511] mb-3">Update status</p>
        <div className="flex flex-wrap gap-2">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={ADMIN_INPUT}>
        <p className="font-semibold text-foreground mb-4">Order timeline</p>
        <ol className="space-y-3">
          {TIMELINE_STEPS.map((step, index) => {
            const done =
              orderStatus === "cancelled"
                ? index <= TIMELINE_STEPS.findIndex((s) => s.key === "pending")
                : reachedIndex >= 0 && index <= reachedIndex;
            const event = timeline.find((t) => t.status === step.key);
            return (
              <li key={step.key} className="flex gap-3 items-start">
                <span
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                    done ? "bg-primary" : "bg-muted"
                  }`}
                />
                <div>
                  <p className={`text-sm font-body ${done ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                    {step.label}
                  </p>
                  {event ? (
                    <p className="text-xs text-muted-foreground font-body">
                      {new Date(event.atISO).toLocaleString("en-IN")}
                      {event.note ? ` — ${event.note}` : ""}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
        {timeline.length > 0 ? (
          <div className="mt-4 border-t border-border/60 pt-3">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Event log</p>
            {timeline.map((ev, i) => (
              <p key={i} className="text-sm text-muted-foreground font-body">
                <span className="text-foreground capitalize">{ev.status.replace(/_/g, " ")}</span>
                {" · "}
                {new Date(ev.atISO).toLocaleString("en-IN")}
                {ev.note ? ` — ${ev.note}` : ""}
              </p>
            ))}
          </div>
        ) : null}
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4" /> Invoice
        </p>
        {order.invoiceNumber ? (
          <p className="text-xs text-muted-foreground font-body mb-3">
            {String(order.invoiceNumber)}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() => runDocAction("inv-view", () => viewAdminInvoice(orderRef))}
            className={ADMIN_BTN_OUTLINE}
          >
            View Invoice
          </button>
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() => runDocAction("inv-dl", () => downloadAdminInvoice(orderRef))}
            className={ADMIN_BTN_OUTLINE}
          >
            Download Invoice
          </button>
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() => runDocAction("inv-print", () => printAdminInvoice(orderRef))}
            className={ADMIN_BTN_OUTLINE}
          >
            <Printer className="w-3.5 h-3.5 inline mr-1" />
            Print Invoice
          </button>
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() =>
              runDocAction("inv-gen", async () => {
                await generateAdminInvoice(orderRef, true);
                toast.success("Invoice generated");
                await load();
              })
            }
            className={ADMIN_BTN_PRIMARY}
          >
            {docBusy === "inv-gen" ? "Generating…" : "Generate Invoice"}
          </button>
        </div>

        <p className="font-semibold text-foreground mb-3 flex items-center gap-2">
          <Package className="w-4 h-4" /> Shipping label
        </p>
        {order.packageWeight ? (
          <p className="text-xs text-muted-foreground font-body mb-3">
            {String(order.packageWeight)} · {String(order.packageDimensions || "")}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() => runDocAction("lbl-view", () => viewAdminShippingLabel(orderRef))}
            className={ADMIN_BTN_OUTLINE}
          >
            View Label
          </button>
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() => runDocAction("lbl-dl", () => downloadAdminShippingLabel(orderRef))}
            className={ADMIN_BTN_OUTLINE}
          >
            Download Label
          </button>
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() => runDocAction("lbl-print", () => printAdminShippingLabel(orderRef))}
            className={ADMIN_BTN_OUTLINE}
          >
            <Printer className="w-3.5 h-3.5 inline mr-1" />
            Print Label
          </button>
          <button
            type="button"
            disabled={!!docBusy}
            onClick={() =>
              runDocAction("lbl-gen", async () => {
                await generateAdminShippingLabel(orderRef, true);
                toast.success("Shipping label generated");
                await load();
              })
            }
            className={ADMIN_BTN_PRIMARY}
          >
            {docBusy === "lbl-gen" ? "Generating…" : "Generate Label"}
          </button>
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-foreground mb-3">Update status</p>
        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={ADMIN_INPUT}
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button type="button" onClick={saveStatus} className={ADMIN_BTN_PRIMARY}>
            Save status
          </button>
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-[#4A2511] mb-3">Timeline</p>
        <div className="space-y-2">
          {timeline.map((ev, i) => (
            <div key={i} className="text-sm text-muted-foreground font-body">
              <span className="text-[#4A2511] font-medium capitalize">
                {(ev.label || ev.status).replace(/_/g, " ")}
              </span>
              {" · "}
              {new Date(ev.atISO || ev.at || "").toLocaleString("en-IN")}
              {ev.note ? ` — ${ev.note}` : ""}
            </div>
          ))}
          {timeline.length === 0 ? <p className="text-muted-foreground text-sm">No timeline entries</p> : null}
        </div>
      </div>
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="bg-card border-border text-foreground">
          <DialogHeader>
            <DialogTitle>Cancel order</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <select
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value as typeof cancelReason)}
              className={ADMIN_INPUT}
            >
              {CANCELLATION_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {cancelReason === "Other" ? (
              <textarea
                value={cancelCustom}
                onChange={(e) => setCancelCustom(e.target.value)}
                rows={3}
                className={`${ADMIN_INPUT} min-h-[80px] py-2`}
                placeholder="Reason…"
              />
            ) : null}
          </div>
          <DialogFooter>
            <button type="button" onClick={() => setCancelOpen(false)} className={ADMIN_BTN_OUTLINE}>
              Back
            </button>
            <button
              type="button"
              disabled={cancelling}
              onClick={submitCancel}
              className={ADMIN_BTN_PRIMARY}
            >
              {cancelling ? "Cancelling…" : "Confirm cancel"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
