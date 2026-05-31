import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminOrder, updateAdminOrderStatus } from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_TEXT_LABEL,
  ORDER_STATUSES,
} from "@/lib/adminUi";

export default function AdminOrderDetailPage() {
  const { id } = useParams();
  const [order, setOrder] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("");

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

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
      </div>
    );
  }

  if (!order) return <p className="text-red-600 font-body">Order not found</p>;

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
            ₹{Number(order.totalAmount).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className={`${ADMIN_TEXT_LABEL} mb-2`}>Shipping address</p>
        <p className="text-sm text-[#4A2511] font-body">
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
            </div>
          ))}
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-[#4A2511] mb-3">Update status</p>
        <div className="flex flex-wrap gap-2">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={ADMIN_INPUT}>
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
    </div>
  );
}
