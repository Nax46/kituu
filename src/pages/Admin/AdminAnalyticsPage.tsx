import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { fetchAdminAnalytics } from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_LOADER,
  ADMIN_SUBHEADING,
  ADMIN_TEXT_LABEL,
  formatAdminError,
} from "@/lib/adminUi";

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await fetchAdminAnalytics();
      setData(result);
    } catch (e) {
      setData(null);
      setError(formatAdminError(e, "Could not load analytics"));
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

  if (error || !data) {
    return (
      <div className="space-y-4">
        <h1 className={ADMIN_HEADING}>Analytics</h1>
        <p className="text-red-600 text-sm font-body">{error || "Could not load analytics"}</p>
        <button type="button" onClick={() => void load()} className={`text-sm ${ADMIN_BTN_PRIMARY}`}>
        <p className="text-destructive text-sm">{error || "Could not load analytics"}</p>
        <button type="button" onClick={() => void load()} className="text-sm text-primary inline-flex items-center gap-1">
          <RefreshCw className="w-4 h-4" /> Retry
        </button>
      </div>
    );
  }

  const monthly = (data.monthlySales || []) as Array<{ month: string; revenue: number; orders: number }>;
  const best = (data.bestSellingProducts || []) as Array<{ name: string; units: number; revenue: number }>;
  const topItems = (data.categorySales || []) as Array<{ category: string; units: number; revenue: number }>;
  const maxRevenue = Math.max(...monthly.map((m) => m.revenue), 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={ADMIN_HEADING}>Analytics</h1>
          <p className={ADMIN_SUBHEADING}>Revenue, orders, and product performance from MongoDB</p>
        </div>
        <button type="button" onClick={() => void load()} className="text-sm text-[#8b1a1a] hover:underline inline-flex items-center gap-1 font-body">
        <button type="button" onClick={() => void load()} className="text-sm text-primary hover:underline inline-flex items-center gap-1">
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Revenue (paid)", `₹${Number(data.totalRevenue).toLocaleString("en-IN")}`],
          ["Orders", data.totalOrders],
          ["Users", data.totalUsers],
          ["Products", data.totalProducts],
        ].map(([title, value]) => (
          <div key={String(title)} className={ADMIN_CARD}>
            <p className={ADMIN_TEXT_LABEL}>{title}</p>
            <p className="text-2xl font-display text-[#4A2511] mt-2">{value}</p>
            <p className="text-xs text-muted-foreground uppercase font-body">{title}</p>
            <p className="text-2xl font-display text-foreground mt-2">{value}</p>
          </div>
        ))}
      </section>

      <div className={ADMIN_CARD}>
        <h2 className="font-semibold text-[#4A2511] mb-4 font-body">Monthly sales</h2>
        <h2 className="font-semibold text-foreground mb-4 font-body">Monthly sales</h2>
        <div className="h-44 flex items-end gap-2">
          {monthly.map((item) => (
            <div key={`${item.month}-${item.revenue}`} className="flex-1 flex flex-col items-center gap-2 min-w-0">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-primary/80 to-primary"
                style={{ height: `${Math.max(8, (item.revenue / maxRevenue) * 140)}px` }}
              />
              <span className="text-[10px] text-muted-foreground truncate w-full text-center">{item.month}</span>
            </div>
          ))}
          {monthly.length === 0 ? <p className="text-sm text-muted-foreground">No order data yet</p> : null}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={ADMIN_CARD}>
          <h2 className="font-semibold text-[#4A2511] mb-3 font-body">Best selling products</h2>
          <div className="space-y-2">
            {best.map((row) => (
              <div key={row.name} className="flex justify-between text-sm border-b border-[#8b1a1a]/10 pb-2">
                <span className="text-[#4A2511] line-clamp-1">{row.name}</span>
                <span className="text-[#8b1a1a] shrink-0 ml-2">
          <h2 className="font-semibold text-foreground mb-3 font-body">Best selling products</h2>
          <div className="space-y-2">
            {best.map((row) => (
              <div key={row.name} className="flex justify-between text-sm border-b border-border/60 pb-2">
                <span className="text-foreground line-clamp-1">{row.name}</span>
                <span className="text-primary shrink-0 ml-2">
                  {row.units} sold · ₹{row.revenue.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
            {best.length === 0 ? <p className="text-sm text-muted-foreground">No sales data yet</p> : null}
          </div>
        </div>

        <div className={ADMIN_CARD}>
          <h2 className="font-semibold text-[#4A2511] mb-3 font-body">Top line items</h2>
          <div className="space-y-2">
            {topItems.map((row) => (
              <div key={row.category} className="flex justify-between text-sm border-b border-[#8b1a1a]/10 pb-2">
                <span className="text-[#4A2511] line-clamp-1">{row.category}</span>
                <span className="text-[#8b1a1a] shrink-0 ml-2">
          <h2 className="font-semibold text-foreground mb-3 font-body">Top line items</h2>
          <div className="space-y-2">
            {topItems.map((row) => (
              <div key={row.category} className="flex justify-between text-sm border-b border-border/60 pb-2">
                <span className="text-foreground line-clamp-1">{row.category}</span>
                <span className="text-primary shrink-0 ml-2">
                  {row.units} units · ₹{row.revenue.toLocaleString("en-IN")}
                </span>
              </div>
            ))}
            {topItems.length === 0 ? <p className="text-sm text-muted-foreground">No sales data yet</p> : null}
          </div>
        </div>
      </div>
    </div>
  );
}
