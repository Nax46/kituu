import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  banAdminUser,
  deleteAdminUser,
  fetchAdminUserLogins,
  fetchAdminUserProfile,
  setAdminUserActive,
} from "@/lib/adminApi";
import {
  ADMIN_BADGE,
  ADMIN_BTN_GHOST,
  ADMIN_BTN_OUTLINE,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_TABLE,
  ADMIN_TABLE_CELL,
  ADMIN_TABLE_HEAD,
  ADMIN_TABLE_ROW,
  formatAdminError,
} from "@/lib/adminUi";
import { cn } from "@/lib/utils";

type Tab = "overview" | "orders" | "wishlist" | "addresses" | "designs" | "logins";

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const [tab, setTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [logins, setLogins] = useState<unknown[]>([]);
  const [loginTotal, setLoginTotal] = useState(0);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await fetchAdminUserProfile(id);
      setProfile(data);
      const loginData = await fetchAdminUserLogins(id, 50);
      setLogins(loginData.logins);
      setLoginTotal(loginData.total);
    } catch (e) {
      toast.error(formatAdminError(e));
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!profile || !id) {
    return <p className="text-destructive">User not found</p>;
  }

  const user = profile.user as Record<string, unknown>;
  const analytics = profile.analytics as Record<string, number>;
  const orders = (profile.orders || []) as Array<Record<string, unknown>>;
  const wishlists = (profile.wishlists || []) as Array<{ items?: unknown[] }>;
  const addresses = (profile.addresses || []) as Array<Record<string, unknown>>;
  const customDesigns = (profile.customDesigns || []) as Array<Record<string, unknown>>;
  const recentLogins = (profile.loginHistory || []) as Array<Record<string, unknown>>;

  const wishlistCount = wishlists.reduce((n, w) => n + (w.items?.length || 0), 0);

  const handleBan = async () => {
    const reason = window.prompt("Ban reason:", "Policy violation");
    if (!reason) return;
    try {
      await banAdminUser(id, true, reason);
      toast.success("User banned");
      await load();
    } catch (e) {
      toast.error(formatAdminError(e));
    }
  };

  const handleUnban = async () => {
    try {
      await banAdminUser(id, false);
      toast.success("Ban removed");
      await load();
    } catch (e) {
      toast.error(formatAdminError(e));
    }
  };

  const handleToggleActive = async () => {
    try {
      await setAdminUserActive(id, !user.isActive);
      toast.success(user.isActive ? "Account deactivated" : "Account reactivated");
      await load();
    } catch (e) {
      toast.error(formatAdminError(e));
    }
  };

  const handleSoftDelete = async () => {
    if (!window.confirm("Soft-delete this user? They will not be able to log in.")) return;
    try {
      await deleteAdminUser(id);
      toast.success("User removed");
      window.location.href = "/admin/users";
    } catch (e) {
      toast.error(formatAdminError(e));
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "orders", label: "Orders" },
    { key: "wishlist", label: "Wishlist" },
    { key: "addresses", label: "Addresses" },
    { key: "designs", label: "Custom Designs" },
    { key: "logins", label: "Login Activity" },
  ];

  return (
    <div className="space-y-5 max-w-5xl">
      <Link to="/admin/users" className="text-sm text-primary hover:underline">
        ← Back to customers
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className={ADMIN_HEADING}>{String(user.name)}</h1>
          <p className="text-sm font-body text-muted-foreground mt-1">
            {String(user.email || "—")} · {String(user.mobileNumber || "—")}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span
              className={cn(
                ADMIN_BADGE,
                user.isBanned ? "bg-rose-100 text-destructive" : "bg-emerald-100 text-emerald-800",
              )}
            >
              {user.isBanned ? "Banned" : user.isActive ? "Active" : "Inactive"}
            </span>
            {user.deletedAt ? (
              <span className={cn(ADMIN_BADGE, "bg-muted text-muted-foreground")}>Deleted</span>
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleToggleActive} className={ADMIN_BTN_OUTLINE}>
            {user.isActive ? "Deactivate" : "Reactivate"}
          </button>
          {user.isBanned ? (
            <button type="button" onClick={handleUnban} className={ADMIN_BTN_GHOST}>
              Remove ban
            </button>
          ) : (
            <button type="button" onClick={handleBan} className={ADMIN_BTN_OUTLINE}>
              Ban user
            </button>
          )}
          <button type="button" onClick={handleSoftDelete} className={ADMIN_BTN_GHOST}>
            Soft delete
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border/60 pb-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm font-body transition-colors",
              tab === t.key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-primary hover:bg-primary/10",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={ADMIN_CARD}>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Basic info</p>
            <dl className="space-y-2 text-sm font-body">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Registered</dt>
                <dd className="text-foreground">
                  {user.createdAt
                    ? new Date(String(user.createdAt)).toLocaleDateString("en-IN")
                    : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Last login</dt>
                <dd className="text-foreground">
                  {user.lastLoginAt
                    ? new Date(String(user.lastLoginAt)).toLocaleString("en-IN")
                    : "—"}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Login count</dt>
                <dd className="text-foreground">{Number(user.loginCount ?? analytics.loginCount ?? 0)}</dd>
              </div>
            </dl>
            {user.isBanned && user.banReason ? (
              <p className="mt-3 text-xs text-destructive border-t border-border/60 pt-3">
                Ban reason: {String(user.banReason)}
                {user.bannedAt
                  ? ` · ${new Date(String(user.bannedAt)).toLocaleDateString("en-IN")}`
                  : ""}
              </p>
            ) : null}
          </div>
          <div className={ADMIN_CARD}>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Analytics</p>
            <dl className="space-y-2 text-sm font-body">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Total orders</dt>
                <dd className="text-primary font-semibold">{analytics.totalOrders}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Lifetime spend</dt>
                <dd className="text-primary font-semibold">
                  ₹{Number(analytics.totalSpend || 0).toLocaleString("en-IN")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Avg order value</dt>
                <dd className="text-foreground">
                  ₹{Number(analytics.averageOrderValue || 0).toLocaleString("en-IN")}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Wishlist items</dt>
                <dd className="text-foreground">{wishlistCount}</dd>
              </div>
            </dl>
          </div>
          <div className={`${ADMIN_CARD} sm:col-span-2`}>
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">Recent logins</p>
            {recentLogins.length === 0 ? (
              <p className="text-sm text-muted-foreground">No login history yet.</p>
            ) : (
              <ul className="space-y-2 text-sm font-body text-muted-foreground">
                {recentLogins.map((row, i) => (
                  <li key={i}>
                    {new Date(String(row.loginTime)).toLocaleString("en-IN")} · {String(row.device)} ·{" "}
                    {String(row.browser)} · {String(row.ip || "—")}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className={ADMIN_CARD}>
          <table className={ADMIN_TABLE}>
            <thead>
              <tr className={ADMIN_TABLE_HEAD}>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Order</th>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Status</th>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Total</th>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Date</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={String(o._id || o.orderId)} className={ADMIN_TABLE_ROW}>
                  <td className={ADMIN_TABLE_CELL}>
                    <Link
                      to={`/admin/orders/${o._id || o.orderId}`}
                      className="hover:opacity-80"
                    >
                      <span className="order-code">{String(o.orderId)}</span>
                    </Link>
                  </td>
                  <td className={`${ADMIN_TABLE_CELL} capitalize`}>{String(o.status)}</td>
                  <td className={ADMIN_TABLE_CELL}>
                    ₹{Number(o.totalAmount).toLocaleString("en-IN")}
                  </td>
                  <td className={ADMIN_TABLE_CELL}>
                    {o.createdAt
                      ? new Date(String(o.createdAt)).toLocaleDateString("en-IN")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "wishlist" && (
        <div className={ADMIN_CARD}>
          <p className="text-foreground font-medium mb-2">{wishlistCount} items across {wishlists.length} lists</p>
          {wishlists.length === 0 ? (
            <p className="text-sm text-muted-foreground">No wishlist data.</p>
          ) : (
            <ul className="space-y-3 text-sm font-body text-muted-foreground">
              {wishlists.map((w, i) => (
                <li key={i}>
                  <span className="text-foreground">{(w as { name?: string }).name || "List"}</span> —{" "}
                  {(w.items || []).length} items
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "addresses" && (
        <div className={ADMIN_CARD}>
          {addresses.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved addresses.</p>
          ) : (
            <ul className="space-y-3 text-sm font-body">
              {addresses.map((a, i) => (
                <li key={i} className="border-b border-border/60 pb-3 text-foreground">
                  {String(a.fullName || a.name)} · {String(a.mobile || a.phone)}
                  <br />
                  {String(a.addressLine1 || a.address)}, {String(a.city)}, {String(a.state)}{" "}
                  {String(a.pincode)}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "designs" && (
        <div className={ADMIN_CARD}>
          {customDesigns.length === 0 ? (
            <p className="text-sm text-muted-foreground">No custom design requests linked to this user.</p>
          ) : (
            <ul className="space-y-2 text-sm font-body text-muted-foreground">
              {customDesigns.map((d, i) => (
                <li key={i}>
                  {String(d.description).slice(0, 80)}… ·{" "}
                  <span className="capitalize text-primary">{String(d.status)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab === "logins" && (
        <div className={ADMIN_CARD}>
          <p className="text-sm text-muted-foreground mb-3">Total logins recorded: {loginTotal}</p>
          <table className={ADMIN_TABLE}>
            <thead>
              <tr className={ADMIN_TABLE_HEAD}>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Time</th>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Device</th>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>Browser</th>
                <th className={`${ADMIN_TABLE_CELL} font-medium`}>IP</th>
              </tr>
            </thead>
            <tbody>
              {logins.map((row, i) => {
                const r = row as Record<string, unknown>;
                return (
                  <tr key={i} className={ADMIN_TABLE_ROW}>
                    <td className={ADMIN_TABLE_CELL}>
                      {new Date(String(r.loginTime)).toLocaleString("en-IN")}
                    </td>
                    <td className={ADMIN_TABLE_CELL}>{String(r.device)}</td>
                    <td className={ADMIN_TABLE_CELL}>{String(r.browser)}</td>
                    <td className={ADMIN_TABLE_CELL}>{String(r.ip || "—")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
