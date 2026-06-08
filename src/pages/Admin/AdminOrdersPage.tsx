import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, Printer, Search } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminOrders } from "@/lib/adminApi";
import {
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  formatAdminError,
  ORDER_STATUSES,
} from "@/lib/adminUi";
import { downloadBulkShippingLabels, printBulkShippingLabels } from "@/lib/orderDocuments";
import { ADMIN_CARD, ADMIN_HEADING, ADMIN_INPUT, formatAdminError, ORDER_STATUSES } from "@/lib/adminUi";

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
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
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
      setSelected(new Set());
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

  const toggleSelect = (orderId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(orderId)) next.delete(orderId);
      else next.add(orderId);
      return next;
    });
  };

  const selectAll = () => {
    if (selected.size === rows.length) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => r.orderId || r.orderNumber || r._id)));
  };

  const selectedIds = Array.from(selected);

  const runBulk = async (action: "print" | "download") => {
    if (selectedIds.length === 0) {
      toast.error("Select at least one order");
      return;
    }
    setBulkBusy(true);
    try {
      if (action === "download") await downloadBulkShippingLabels(selectedIds);
      else await printBulkShippingLabels(selectedIds);
      toast.success(
        action === "download" ? "Labels PDF downloaded" : "Labels sent to print",
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Bulk action failed");
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className={ADMIN_HEADING}>Orders</h1>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}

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

      {selectedIds.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <span className="text-sm font-body text-foreground">{selectedIds.length} selected</span>
          <button
            type="button"
            disabled={bulkBusy}
            onClick={() => void runBulk("print")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Shipping Labels
          </button>
          <button
            type="button"
            disabled={bulkBusy}
            onClick={() => void runBulk("download")}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-muted"
          >
            Download Labels PDF
          </button>
        </div>
      ) : null}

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
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-2">
          {rows.length > 0 ? (
            <label className="flex items-center gap-2 text-xs text-muted-foreground font-body px-1">
              <input
                type="checkbox"
                checked={selected.size === rows.length && rows.length > 0}
                onChange={selectAll}
                className="rounded border-border"
              />
              Select all on this page
            </label>
          ) : null}
          {rows.map((order) => {
            const ref = order.orderId || order.orderNumber || order._id;
            return (
              <div key={order._id} className={`${ADMIN_CARD} flex gap-3 items-start`}>
                <input
                  type="checkbox"
                  checked={selected.has(ref)}
                  onChange={() => toggleSelect(ref)}
                  className="mt-1 rounded border-border shrink-0"
                  onClick={(e) => e.stopPropagation()}
                />
                <Link to={`/admin/orders/${ref}`} className="flex-1 min-w-0 block hover:opacity-90">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-foreground">{ref}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {order.shippingAddress?.name || order.userId?.name || "Customer"} ·{" "}
                        {order.shippingAddress?.city || "—"}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-primary font-semibold">
                        ₹{order.totalAmount.toLocaleString("en-IN")}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize mt-1">
                        {order.status.replace(/_/g, " ")} · {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
          {rows.length === 0 ? <p className="text-sm text-muted-foreground">No orders found</p> : null}
        </div>
      )}
    </div>
  );
}
