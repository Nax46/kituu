import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminOrder, updateAdminOrderStatus } from "@/lib/adminApi";
import { ADMIN_CARD, ORDER_STATUSES } from "@/lib/adminUi";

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
        <Loader2 className="w-8 h-8 animate-spin text-[#E8D5C4]" />
      </div>
    );
  }

  if (!order) return <p className="text-rose-300">Order not found</p>;

  const shipping = (order.shippingAddress || {}) as Record<string, string>;
  const items = (order.items || []) as Array<Record<string, unknown>>;
  const timeline = (order.timeline || []) as Array<{ status: string; atISO: string; note?: string }>;
  const user = order.userId as Record<string, string> | undefined;

  return (
    <div className="space-y-4 max-w-4xl">
      <Link to="/admin/orders" className="text-sm text-[#D9B8A0] hover:underline">
        ← Back to orders
      </Link>
      <h1 className="font-display text-2xl text-white">Order {String(order.orderId || id)}</h1>

      <div className={`${ADMIN_CARD} grid gap-4 sm:grid-cols-2`}>
        <div>
          <p className="text-xs text-[#E8D5C4]/60 uppercase">Customer</p>
          <p className="text-white mt-1">{shipping.name || user?.name}</p>
          <p className="text-sm text-[#E8D5C4]/70">{user?.email}</p>
          <p className="text-sm text-[#E8D5C4]/70">{shipping.mobile}</p>
        </div>
        <div>
          <p className="text-xs text-[#E8D5C4]/60 uppercase">Payment</p>
          <p className="text-white mt-1 capitalize">
            {String(order.paymentMethod)} · {String(order.paymentStatus)}
          </p>
          <p className="text-lg text-[#D9B8A0] font-semibold font-numeric mt-1">
            ₹{Number(order.totalAmount).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="text-xs text-[#E8D5C4]/60 uppercase mb-2">Shipping address</p>
        <p className="text-sm text-[#F5EDE4]">
          {shipping.address}, {shipping.city}, {shipping.state} {shipping.pincode}
        </p>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-white mb-3">Items</p>
        <div className="space-y-2">
          {items.map((it, i) => (
            <div key={i} className="flex justify-between text-sm border-b border-[#E8D5C4]/10 pb-2">
              <span>
                {String(it.name)} × {Number(it.quantity)}
              </span>
              <span className="text-[#D9B8A0] font-numeric">₹{Number(it.price).toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-white mb-3">Update status</p>
        <div className="flex flex-wrap gap-2">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-10 rounded-lg border border-[#E8D5C4]/15 bg-[#140c0a] px-3 text-sm text-[#F5EDE4]"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={saveStatus}
            className="rounded-lg bg-[#7E1E1E] px-4 py-2 text-sm font-semibold text-white"
          >
            Save status
          </button>
        </div>
      </div>

      <div className={ADMIN_CARD}>
        <p className="font-semibold text-white mb-3">Timeline</p>
        <div className="space-y-2">
          {timeline.map((ev, i) => (
            <div key={i} className="text-sm text-[#E8D5C4]/80">
              <span className="text-white capitalize">{ev.status.replace(/_/g, " ")}</span>
              {" · "}
              {new Date(ev.atISO).toLocaleString("en-IN")}
              {ev.note ? ` — ${ev.note}` : ""}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
