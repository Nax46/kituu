import { useCallback, useEffect, useState } from "react";
import { Loader2, Search } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminUsers, setAdminUserActive } from "@/lib/adminApi";
import { ADMIN_CARD, ADMIN_HEADING, formatAdminError } from "@/lib/adminUi";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fetchAdminUser } from "@/lib/adminApi";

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
  const [selected, setSelected] = useState<{ user: UserRow; orders: unknown[] } | null>(null);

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

  const viewUser = async (user: UserRow) => {
    try {
      const data = await fetchAdminUser(user._id);
      setSelected({ user: data.user as UserRow, orders: data.orders });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load user");
    }
  };

  return (
    <div className="space-y-4">
      <h1 className={ADMIN_HEADING}>Customers</h1>
      {error ? <p className="text-sm text-rose-300">{error}</p> : null}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#E8D5C4]/50" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search users..."
          className="w-full h-10 rounded-xl border border-[#E8D5C4]/15 bg-[#1B110F] pl-10 pr-3 text-sm text-[#F5EDE4]"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-[#E8D5C4]" />
        </div>
      ) : (
        <div className="space-y-2">
          {rows.map((user) => (
            <div key={user._id} className={`${ADMIN_CARD} flex flex-wrap items-center justify-between gap-3`}>
              <button type="button" onClick={() => viewUser(user)} className="text-left">
                <p className="font-semibold text-white">{user.name}</p>
                <p className="text-xs text-[#E8D5C4]/65">
                  {user.email || "—"} · {user.mobileNumber || "No phone"}
                </p>
                <p className="text-xs text-[#E8D5C4]/50 mt-1">
                  {user.ordersCount ?? 0} orders · Joined{" "}
                  {new Date(user.createdAt).toLocaleDateString("en-IN")}
                </p>
              </button>
              <div className="flex gap-2">
                <span className={`text-xs px-2 py-1 rounded ${user.isActive ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"}`}>
                  {user.isActive ? "Active" : "Disabled"}
                </span>
                <button
                  type="button"
                  onClick={() => toggle(user)}
                  className="text-xs rounded-lg border border-[#E8D5C4]/20 px-3 py-1.5 text-[#E8D5C4]"
                >
                  {user.isActive ? "Disable" : "Enable"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="bg-[#1B110F] border-[#E8D5C4]/15 text-[#F5EDE4] max-h-[85vh] overflow-y-auto">
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.user.name}</DialogTitle>
              </DialogHeader>
              <p className="text-sm text-[#E8D5C4]/70">{selected.user.email || selected.user.mobileNumber}</p>
              <p className="font-semibold text-white mt-4 mb-2">Orders ({selected.orders.length})</p>
              <div className="space-y-2 text-sm">
                {(selected.orders as Array<Record<string, unknown>>).map((o) => (
                  <div key={String(o._id)} className="border border-[#E8D5C4]/10 rounded-lg p-2">
                    {String(o.orderId)} — ₹{Number(o.totalAmount).toLocaleString("en-IN")} — {String(o.status)}
                  </div>
                ))}
                {selected.orders.length === 0 ? <p className="text-[#E8D5C4]/60">No orders yet</p> : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
