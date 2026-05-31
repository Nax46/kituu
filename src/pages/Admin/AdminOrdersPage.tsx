import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, Search } from "lucide-react";
import { fetchAdminOrders } from "@/lib/adminApi";
import {
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  formatAdminError,
  ORDER_STATUSES,
} from "@/lib/adminUi";

interface OrderRow {
  _id: string;
  orderId: string;
  orderNumber?: string;
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  createdAt: string;
  shippingAddress?: { name?: string; mobile?: string; city?: string };
  userId?: { name?: string; email?: string };
}

export default function AdminOrdersPage() {
  const [params, setParams] = useSearchParams();
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const status = params.get("status") || "all";

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAdminOrders({
        status: status === "all" ? undefined : status,
        q: q.trim() || undefined,
      });
      setRows(data as OrderRow[]);
    } catch (e) {
      setRows([]);
      setError(formatAdminError(e));
    } finally {
      setLoading(false);
    }
  }, [status, q]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  useEffect(() => {
    const onFocus = () => void load();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [load]);

  return (
    <div className="space-y-4">
      <h1 className={ADMIN_HEADING}>Orders</h1>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search order ID, name, phone..."
            className={`${ADMIN_INPUT} pl-10`}
          />
        </div>
        <select
          value={status}
          onChange={(e) => setParams(e.target.value === "all" ? {} : { status: e.target.value })}
          className={ADMIN_INPUT}
        >
          <option value="all">All statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((order) => (
            <Link
              key={order._id}
              to={`/admin/orders/${order.orderId || order._id}`}
              className={`${ADMIN_CARD} block hover:border-[#8b1a1a]/30`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#4A2511]">{order.orderId || order.orderNumber}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {order.shippingAddress?.name || order.userId?.name || "Customer"} ·{" "}
                    {order.shippingAddress?.city || "—"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[#8b1a1a] font-semibold">₹{order.totalAmount.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-muted-foreground capitalize mt-1">
                    {order.status.replace(/_/g, " ")} · {order.paymentMethod}
                  </p>
                </div>
              </div>
            </Link>
          ))}
          {rows.length === 0 ? <p className="text-sm text-muted-foreground">No orders found</p> : null}
        </div>
      )}
    </div>
  );
}
