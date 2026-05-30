import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Boxes,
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
import AdminNotifications from "@/components/admin/AdminNotifications";
import AdminDbBanner from "@/components/admin/AdminDbBanner";

const navItems = [
  { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/products", label: "Products", icon: Boxes },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/custom-designs", label: "Custom Designs", icon: Palette },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-body transition-colors",
                isActive
                  ? "bg-gradient-to-r from-[#8b1a1a] to-[#6c1818] text-white shadow-[0_4px_16px_rgba(139,26,26,0.3)]"
                  : "text-[#E8D5C4]/85 hover:bg-[#8b1a1a]/15 hover:text-white",
              )
            }
          >
            <Icon className="w-4 h-4" />
            {item.label}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function AdminLayout() {
  const navigate = useNavigate();
  const admin = getAdminSession();

  const handleLogout = () => {
    logoutAdmin();
    navigate("/admin-login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#140c0a] via-[#1B110F] to-[#2a1510] text-[#F5EDE4]">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:flex flex-col border-r border-[#E8D5C4]/10 bg-[#1B110F]">
          <div className="p-6 border-b border-[#E8D5C4]/10">
            <Link to="/admin/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#7E1E1E]/20 border border-[#7E1E1E]/30 flex items-center justify-center">
                <Shield className="w-5 h-5 text-[#D9B8A0]" />
              </div>
              <div>
                <p className="font-display text-lg text-white">OnCanvas Admin</p>
                <p className="text-xs font-body text-[#E8D5C4]/60">Control panel</p>
              </div>
            </Link>
          </div>
          <div className="p-4 flex-1">
            <SidebarNav />
          </div>
          <div className="p-4 border-t border-[#E8D5C4]/10">
            <button
              type="button"
              onClick={handleLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8D5C4]/15 px-3 py-2.5 text-sm font-body text-[#E8D5C4] hover:bg-[#E8D5C4]/5"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <header className="h-16 px-4 sm:px-6 border-b border-[#E8D5C4]/10 bg-[#1B110F]/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <Sheet>
                  <SheetTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center justify-center rounded-xl border border-[#E8D5C4]/20 px-3 py-2 text-[#E8D5C4]"
                      aria-label="Open admin navigation"
                    >
                      <Menu className="w-4 h-4" />
                    </button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="w-[290px] bg-[#1B110F] border-r border-[#E8D5C4]/10 text-[#F5EDE4] p-4"
                  >
                    <SidebarNav />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#E8D5C4]/15 px-3 py-2.5 text-sm text-[#E8D5C4]"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </SheetContent>
                </Sheet>
              </div>
              <p className="font-display text-lg text-white">Admin Panel</p>
            </div>

            <div className="flex items-center gap-3">
              <AdminNotifications />
              <div className="text-right hidden sm:block">
                <p className="text-sm font-body text-[#E8D5C4]">{admin?.email}</p>
                <p className="text-[11px] uppercase tracking-wider text-[#E8D5C4]/60">Administrator</p>
              </div>
            </div>
          </header>

          <main className="p-4 sm:p-6">
            <AdminDbBanner />
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
