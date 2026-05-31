import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Boxes,
  IndianRupee,
  Loader2,
  Palette,
  RefreshCw,
  ShoppingCart,
  Truck,
  Users,
} from "lucide-react";
import { fetchAdminHealth, fetchAdminStats } from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_LOADER,
  ADMIN_SUBHEADING,
  formatAdminError,
} from "@/lib/adminUi";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const health = await fetchAdminHealth();
      setDbConnected(health.dbConnected);
      if (!health.dbConnected) {
        setStats(null);
        setError(health.message || "Database unavailable");
        return;
      }
      const data = await fetchAdminStats();
      setStats(data);
    } catch (e) {
      setStats(null);
      setError(formatAdminError(e, "Failed to load dashboard"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className={ADMIN_HEADING}>Dashboard Overview</h1>
          <p className={ADMIN_SUBHEADING}>Live metrics from MongoDB</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 max-w-lg">
          <p className="font-semibold text-amber-900">
            {dbConnected === false ? "Database unavailable" : "Could not load dashboard"}
          </p>
          <p className="text-sm text-amber-800/80 mt-2 font-body">{error}</p>
          <button
            type="button"
            onClick={() => void load()}
            className={`mt-4 ${ADMIN_BTN_PRIMARY}`}
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  const cards = [
    { title: "Total Orders", value: stats.totalOrders, icon: ShoppingCart, href: "/admin/orders" },
    {
      title: "Revenue (paid)",
      value: `₹${stats.revenue.toLocaleString("en-IN")}`,
      icon: IndianRupee,
      href: "/admin/analytics",
    },
    { title: "Pending Orders", value: stats.pendingOrders, icon: ShoppingCart, href: "/admin/orders?status=pending" },
    { title: "Processing", value: stats.processingOrders, icon: ShoppingCart, href: "/admin/orders?status=processing" },
    { title: "Shipped", value: stats.shippedOrders ?? 0, icon: Truck, href: "/admin/orders?status=shipped" },
    { title: "Delivered", value: stats.deliveredOrders, icon: Truck, href: "/admin/orders?status=delivered" },
    { title: "Total Users", value: stats.totalUsers, icon: Users, href: "/admin/users" },
    { title: "Active Products", value: stats.totalProducts, icon: Boxes, href: "/admin/products" },
    {
      title: "Custom Designs",
      value: stats.customDesignRequests ?? 0,
      icon: Palette,
      href: "/admin/custom-designs",
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={ADMIN_HEADING}>Dashboard Overview</h1>
          <p className={ADMIN_SUBHEADING}>
            Live metrics from MongoDB
            {dbConnected ? (
              <span className="ml-2 text-emerald-600">· Connected</span>
            ) : null}
          </p>
        </div>
        <button type="button" onClick={() => void load()} className="text-sm text-[#8b1a1a] hover:underline inline-flex items-center gap-1 font-body">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              to={card.href}
              className={`${ADMIN_CARD} hover:border-[#8b1a1a]/35 hover:shadow-[0_16px_48px_rgba(139,26,26,0.15)] transition-all group`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-body">{card.title}</p>
                <Icon className="w-4 h-4 text-[#8b1a1a]/70 group-hover:text-[#8b1a1a] transition-colors" />
              </div>
              <p className="mt-2 font-display text-2xl text-[#4A2511]">{card.value}</p>
              <p className="mt-1 text-xs text-[#8b1a1a] font-body inline-flex items-center gap-1">
                View <ArrowUpRight className="w-3.5 h-3.5" />
              </p>
            </Link>
          );
        })}
      </section>
    </div>
  );
}
