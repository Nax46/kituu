import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Boxes,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Settings,
  Shield,
  ShoppingCart,
  Users,
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { getAdminSession, logoutAdmin } from "@/lib/adminAuth";
import {
  ADMIN_CONTENT,
  ADMIN_EYEBROW,
  ADMIN_HEADER,
  ADMIN_LAYOUT_CONTAINER,
  ADMIN_LAYOUT_ROW,
  ADMIN_NAV_ACTIVE,
  ADMIN_NAV_ICON_ACTIVE,
  ADMIN_NAV_ICON_IDLE,
  ADMIN_NAV_IDLE,
  ADMIN_NAV_ITEM,
  ADMIN_NAV_WRAP,
  ADMIN_PROFILE_CARD,
  ADMIN_SIDEBAR,
  ADMIN_SHELL_BG,
} from "@/lib/adminUi";
import AdminNotifications from "@/components/admin/AdminNotifications";
import AdminDbBanner from "@/components/admin/AdminDbBanner";
import ErrorBoundary from "@/components/ErrorBoundary";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", desc: "Overview & stats", icon: LayoutDashboard },
  { to: "/admin/orders", label: "Orders", desc: "Manage orders", icon: ShoppingCart },
  { to: "/admin/products", label: "Products", desc: "Catalog & images", icon: Boxes },
  { to: "/admin/users", label: "Customers", desc: "User accounts", icon: Users },
  { to: "/admin/custom-designs", label: "Custom Designs", desc: "Design requests", icon: Palette },
  { to: "/admin/analytics", label: "Analytics", desc: "Sales insights", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", desc: "Store configuration", icon: Settings },
];

function SidebarNav({
  onNavigate,
  onLogout,
}: {
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  return (
    <nav className={ADMIN_NAV_WRAP}>
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(ADMIN_NAV_ITEM, isActive ? ADMIN_NAV_ACTIVE : ADMIN_NAV_IDLE)
            }
          >
            {({ isActive }) => (
              <>
                <div className={isActive ? ADMIN_NAV_ICON_ACTIVE : ADMIN_NAV_ICON_IDLE}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="font-body text-sm font-medium">{item.label}</p>
                  <p className="text-[10px] text-muted-foreground">{item.desc}</p>
                </div>
                <ChevronRight
                  className={cn(
                    "w-4 h-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground/40",
                  )}
                />
              </>
            )}
          </NavLink>
        );
      })}
      <button
        type="button"
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left text-destructive hover:bg-destructive/5 transition-colors border-t border-border/30"
      >
        <div className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-destructive/10 text-destructive">
          <LogOut className="w-4 h-4" />
        </div>
        <span className="font-body text-sm font-medium">Logout</span>
      </button>
    </nav>
  );
}

function AdminProfileCard() {
  const admin = getAdminSession();
  return (
    <div className={ADMIN_PROFILE_CARD}>
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full border-2 border-primary/20 bg-primary flex items-center justify-center shrink-0">
          <Shield className="w-6 h-6 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display text-lg font-medium text-foreground truncate">OnCanvas Admin</p>
          <p className="font-body text-xs text-muted-foreground truncate mt-0.5">{admin?.email}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Administrator</p>
        </div>
      </div>
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 pt-4 border-t border-border/50 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-sm font-body font-medium transition-colors"
      >
        <ExternalLink className="w-4 h-4" />
        View storefront
      </a>
    </div>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const admin = getAdminSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin-login", { replace: true });
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className={ADMIN_SHELL_BG}>
      {/* Mobile header */}
      <header className={`${ADMIN_HEADER} lg:hidden`}>
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-xl border border-border p-2 text-foreground"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] bg-background p-4 overflow-y-auto">
            <AdminProfileCard />
            <SidebarNav onNavigate={closeMobileMenu} onLogout={handleLogout} />
          </SheetContent>
        </Sheet>
        <img
          src="/ON_CANVAS_FULL_Logo-removebg-preview.png"
          alt="OnCanvas"
          className="h-8 object-contain"
        />
        <AdminNotifications />
      </header>

      <div className={ADMIN_LAYOUT_CONTAINER}>
        <div className="mb-8 hidden lg:block">
          <p className={ADMIN_EYEBROW}>Administration</p>
          <h1 className="font-display text-3xl md:text-4xl font-light text-foreground">
            Control Panel
          </h1>
        </div>

        <div className={ADMIN_LAYOUT_ROW}>
          {/* Desktop sidebar */}
          <aside className={cn("hidden lg:flex flex-col", ADMIN_SIDEBAR)}>
            <div className="p-6 border-b border-[#8b1a1a]/10 w-full">
              <Link to="/admin/dashboard" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#8b1a1a]/10 border border-[#8b1a1a]/15 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-[#8b1a1a]" />
                </div>
                <div>
                  <p className="font-display text-lg text-[#4A2511]">OnCanvas Admin</p>
                  <p className="text-xs font-body text-muted-foreground">Control panel</p>
                </div>
              </Link>
            </div>
            <div className="p-4 flex-1 w-full">
              <AdminProfileCard />
              <SidebarNav onLogout={handleLogout} />
            </div>
          </aside>

          {/* Main content */}
          <div className={ADMIN_CONTENT}>
            {/* Desktop top bar */}
            <div className={`${ADMIN_HEADER} hidden lg:flex mb-6 rounded-2xl border border-border/60 shadow-sm`}>
              <p className="font-body text-sm text-muted-foreground">
                Signed in as{" "}
                <span className="font-medium text-foreground">{admin?.email}</span>
              </p>
              <div className="flex items-center gap-2">
                <AdminNotifications />
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-body text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </div>

            <main className="p-4 sm:p-6 bg-[#fffaf8] min-h-[calc(100vh-4rem)]">
              <AdminDbBanner />
              <ErrorBoundary fallbackTitle="This section couldn't load">
                <Outlet />
              </ErrorBoundary>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
