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
  XCircle,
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
  ADMIN_SUBHEADING,
  formatAdminError,
} from "@/lib/adminUi";

type ChartPoint = { month: string; value: number };
type TopProduct = { id: number; name: string; units: number; revenue: number };
type TopCategory = { category: string; units: number; revenue: number };

type DashboardData = Record<string, number> & {
  ordersByMonth?: ChartPoint[];
  revenueByMonth?: ChartPoint[];
  topProducts?: TopProduct[];
  topCategories?: TopCategory[];
};

function MiniBarChart({
  data,
  valueKey = "value",
  formatValue,
}: {
  data: ChartPoint[];
  valueKey?: keyof ChartPoint;
  formatValue?: (n: number) => string;
}) {
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1);
  return (
    <div className="flex items-end gap-2 h-36 pt-2">
      {data.map((d) => {
        const val = Number(d[valueKey]) || 0;
        const h = Math.max(8, (val / max) * 100);
        return (
          <div key={d.month} className="flex flex-1 flex-col items-center gap-1 min-w-0">
            <div
              className="w-full rounded-t-md bg-gradient-to-t from-primary/80 to-primary"
              style={{ height: `${h}%` }}
              title={formatValue ? formatValue(val) : String(val)}
            />
            <span className="text-[9px] text-muted-foreground font-body truncate w-full text-center">
              {d.month}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardData | null>(null);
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
      const data = (await fetchAdminStats()) as DashboardData;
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
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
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
          <p className="text-sm text-muted-foreground mt-2 font-body">{error}</p>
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
    { title: "Total Revenue", value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: IndianRupee, href: "/admin/analytics" },
    { title: "Total Orders", value: stats.totalOrders, icon: ShoppingCart, href: "/admin/orders" },
    { title: "Total Products", value: stats.totalProducts, icon: Boxes, href: "/admin/products" },
    { title: "Total Customers", value: stats.totalCustomers ?? stats.totalUsers, icon: Users, href: "/admin/users" },
    { title: "Pending Orders", value: stats.pendingOrders, icon: ShoppingCart, href: "/admin/orders?status=pending" },
    { title: "Cancelled Orders", value: stats.cancelledOrders ?? 0, icon: XCircle, href: "/admin/orders?status=cancelled" },
    { title: "Delivered Orders", value: stats.deliveredOrders, icon: Truck, href: "/admin/orders?status=delivered" },
    {
      title: "Custom Designs",
      value: stats.customDesignRequests ?? 0,
      icon: Palette,
      href: "/admin/custom-designs",
    },
  ];

  const ordersByMonth = stats.ordersByMonth || [];
  const revenueByMonth = stats.revenueByMonth || [];
  const topProducts = stats.topProducts || [];
  const topCategories = stats.topCategories || [];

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
        <button
          type="button"
          onClick={() => void load()}
          className="text-sm text-primary hover:underline inline-flex items-center gap-1 font-body"
        >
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
              className={`${ADMIN_CARD} hover:border-primary/30 transition-all group`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-muted-foreground font-body">{card.title}</p>
                <Icon className="w-4 h-4 text-[#8b1a1a]/70 group-hover:text-[#8b1a1a] transition-colors" />
              </div>
              <p className="mt-2 font-display text-2xl text-[#4A2511]">{card.value}</p>
              <p className="mt-1 text-xs text-[#8b1a1a] font-body inline-flex items-center gap-1">
                <Icon className="w-4 h-4 text-primary group-hover:text-primary/80 transition-colors" />
              </div>
              <p className="mt-2 font-display text-2xl text-foreground">{card.value}</p>
              <p className="mt-1 text-xs text-emerald-700 font-body inline-flex items-center gap-1">
                View <ArrowUpRight className="w-3.5 h-3.5" />
              </p>
            </Link>
          );
        })}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className={ADMIN_CARD}>
          <p className="text-sm font-semibold text-foreground mb-3">Orders by month</p>
          {ordersByMonth.length ? (
            <MiniBarChart data={ordersByMonth} />
          ) : (
            <p className="text-sm text-muted-foreground font-body">No order data yet.</p>
          )}
        </div>
        <div className={ADMIN_CARD}>
          <p className="text-sm font-semibold text-foreground mb-3">Revenue by month</p>
          {revenueByMonth.length ? (
            <MiniBarChart
              data={revenueByMonth}
              formatValue={(n) => `₹${n.toLocaleString("en-IN")}`}
            />
          ) : (
            <p className="text-sm text-muted-foreground font-body">No revenue data yet.</p>
          )}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className={ADMIN_CARD}>
          <p className="text-sm font-semibold text-foreground mb-3">Top products</p>
          {topProducts.length ? (
            <ul className="space-y-2 text-sm font-body">
              {topProducts.map((p) => (
                <li key={p.id} className="flex justify-between gap-2 border-b border-border/60 pb-2">
                  <span className="text-foreground truncate">{p.name}</span>
                  <span className="text-primary shrink-0">{p.units} sold</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No sales yet.</p>
          )}
        </div>
        <div className={ADMIN_CARD}>
          <p className="text-sm font-semibold text-foreground mb-3">Top categories</p>
          {topCategories.length ? (
            <ul className="space-y-2 text-sm font-body">
              {topCategories.map((c) => (
                <li key={c.category} className="flex justify-between gap-2 border-b border-border/60 pb-2">
                  <span className="text-foreground capitalize">{c.category}</span>
                  <span className="text-primary shrink-0">{c.units} units</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No category data yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
