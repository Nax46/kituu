import { Link, useLocation } from "react-router-dom";
import { Heart, Menu, Package, Settings, User } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Profile", to: "/account", icon: User },
  { label: "My Orders", to: "/account?tab=orders", icon: Package },
  { label: "Wishlist", to: "/wishlist", icon: Heart },
  { label: "Settings", to: "/account?tab=security", icon: Settings },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();

  return (
    <nav className="space-y-1">
      {navItems.map((it) => {
        const active =
          location.pathname === it.to ||
          (it.to !== "/" && location.pathname.startsWith(it.to.split("?")[0]));
        const Icon = it.icon;
        return (
          <Link
            key={it.to}
            to={it.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 font-body text-sm transition-colors",
              active
                ? "bg-[#8b1a1a] text-white"
                : "text-[#4A2511]/75 hover:bg-[#8b1a1a]/5 hover:text-[#8b1a1a]",
            )}
          >
            <Icon className="w-4 h-4" />
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

export default function DashboardLayout({
  title,
  subtitle,
  children,
  right,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="hidden lg:block rounded-2xl border border-[#8b1a1a]/10 bg-white p-6 h-fit lg:sticky lg:top-24 shadow-[0_12px_40px_rgba(139,26,26,0.06)]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8b1a1a]/55 font-body mb-4">Dashboard</p>
        <NavList />
      </aside>

      <section className="min-w-0">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#8b1a1a]/55 font-body mb-2">Account</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#8b1a1a] italic leading-tight">{title}</h1>
            {subtitle && <p className="mt-2 font-body text-sm text-[#4A2511]/70">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {right}
            <div className="lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-sm font-body font-semibold text-[#8b1a1a]"
                  >
                    <Menu className="w-4 h-4" /> Menu
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[min(92vw,360px)] bg-[#FDF9F6]">
                  <div className="mt-6">
                    <p className="text-xs uppercase tracking-[0.2em] text-[#8b1a1a]/55 font-body mb-4">Dashboard</p>
                    <NavList />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
        {children}
      </section>
    </div>
  );
}
