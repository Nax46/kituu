import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminUsers, setAdminUserActive } from "@/lib/adminApi";
import {
  ADMIN_BTN_GHOST,
  ADMIN_CARD,
  ADMIN_DIALOG,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  formatAdminError,
} from "@/lib/adminUi";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fetchAdminUser } from "@/lib/adminApi";
import { ADMIN_BTN_GHOST, ADMIN_CARD, ADMIN_HEADING, ADMIN_INPUT, formatAdminError } from "@/lib/adminUi";

interface UserRow {
  _id: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  isActive: boolean;
  createdAt: string;
  ordersCount?: number;
}

export default function AdminUsersPage() {
  const [rows, setRows] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchAdminUsers(q.trim() || undefined);
      setRows(data as UserRow[]);
    } catch (e) {
      setRows([]);
      setError(formatAdminError(e));
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const t = setTimeout(() => void load(), 300);
    return () => clearTimeout(t);
  }, [load]);

  const toggle = async (user: UserRow) => {
    try {
      await setAdminUserActive(user._id, !user.isActive);
      toast.success(user.isActive ? "Account disabled" : "Account enabled");
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className={ADMIN_HEADING}>Customers</h1>
      {error ? <p className="text-sm text-red-600 font-body">{error}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users..."
          className={`${ADMIN_INPUT} pl-10`}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((user) => (
            <div key={user._id} className={`${ADMIN_CARD} flex flex-wrap items-center justify-between gap-3`}>
              <button type="button" onClick={() => viewUser(user)} className="text-left">
                <p className="font-semibold text-[#4A2511]">{user.name}</p>
              <Link to={`/admin/users/${user._id}`} className="text-left flex-1 min-w-0">
                <p className="font-semibold text-foreground">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  {user.email || "—"} · {user.mobileNumber || "No phone"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {user.ordersCount ?? 0} orders · Joined{" "}
                  {new Date(user.createdAt).toLocaleDateString("en-IN")}
                </p>
              </Link>
              <div className="flex gap-2">
                <span className={`text-xs px-2 py-1 rounded font-body ${user.isActive !== false ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>
                  {user.isActive !== false ? "Active" : "Disabled"}
                <span className={`text-xs px-2 py-1 rounded ${user.isActive ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-destructive"}`}>
                  {user.isActive ? "Active" : "Disabled"}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(user)}
                  className={`text-xs ${ADMIN_BTN_GHOST}`}
                  className={`${ADMIN_BTN_GHOST} text-xs py-1.5`}
                >
                  {user.isActive !== false ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className={`${ADMIN_DIALOG} max-h-[85vh] overflow-y-auto`}>
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.user.name}</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">{selected.user.email || selected.user.mobileNumber}</p>
              <p className="font-semibold text-[#4A2511] mt-4 mb-2">Orders ({selected.orders.length})</p>
              <div className="space-y-2 text-sm">
                {(selected.orders as Array<Record<string, unknown>>).map((o) => (
                  <div key={String(o._id)} className="border border-[#8b1a1a]/10 rounded-lg p-2 text-[#4A2511]">
                    {String(o.orderNumber || o.orderId)} — ₹{Number(o.totalAmount).toLocaleString("en-IN")} — {String(o.status)}
                  </div>
                ))}
                {selected.orders.length === 0 ? <p className="text-muted-foreground">No orders yet</p> : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
