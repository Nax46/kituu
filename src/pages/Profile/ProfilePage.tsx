import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  User,
  Package,
  Heart,
  Settings,
  Palette,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  LogIn,
  Loader2,
} from "lucide-react";
import PageLayout from "@/components/layout/PageLayout";
import { getPageMeta } from "@/config/pageRegistry";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const meta = getPageMeta("/profile");

type Tab = "overview" | "orders" | "designs" | "wishlist" | "settings";

const TABS: { id: Tab; label: string; icon: typeof User }[] = [
  { id: "overview", label: "Overview", icon: User },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "designs", label: "Saved Designs", icon: Palette },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "settings", label: "Settings", icon: Settings },
];

interface UserOrder {
  _id: string;
  createdAt?: string;
  status?: string;
  totalAmount?: number;
  items?: { name?: string; quantity?: number }[];
}

function formatMemberSince(createdAt?: string) {
  if (!createdAt) return "Recently joined";
  try {
    return new Date(createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  } catch {
    return "Recently joined";
  }
}

function formatLocation(city?: string, state?: string, address?: string) {
  const parts = [city, state].filter(Boolean);
  if (parts.length) return parts.join(", ");
  if (address?.trim()) return address.trim();
  return "No address saved yet";
}

const ProfilePage = () => {
  const { user, isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (tab !== "orders" && tab !== "overview") return;
    setOrdersLoading(true);
    authFetch("/user-orders")
      .then((res) => setOrders(res.data || []))
      .catch(() => setOrders([]))
      .finally(() => setOrdersLoading(false));
  }, [tab, isAuthenticated]);

  if (authLoading) {
    return (
      <PageLayout meta={meta}>
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-[#7E1E1E]/60" />
        </div>
      </PageLayout>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <PageLayout meta={meta}>
        <div className="mx-auto max-w-md rounded-2xl border border-[#7E1E1E]/12 bg-white p-8 text-center shadow-sm">
          <User className="mx-auto mb-4 h-12 w-12 text-[#7E1E1E]/40" />
          <h2 className="font-display text-xl font-semibold text-[#4A2511]">Your profile</h2>
          <p className="mt-2 font-body text-sm text-[#4A2511]/75">
            Log in to see your account details, orders, and saved items.
          </p>
          <Button
            type="button"
            className="mt-6 w-full bg-[#7E1E1E] hover:bg-[#5D1616]"
            onClick={() => openAuthModal("login")}
          >
            <LogIn className="mr-2 h-4 w-4" />
            Login
          </Button>
          <button
            type="button"
            className="mt-3 font-body text-sm font-medium text-[#7E1E1E] hover:underline"
            onClick={() => openAuthModal("signup")}
          >
            Create an account
          </button>
        </div>
      </PageLayout>
    );
  }

  const initials =
    user.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "OC";

  const location = formatLocation(
    user.profile?.city,
    user.profile?.state,
    user.profile?.address,
  );

  return (
    <PageLayout meta={meta}>
      <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
        <motion.aside
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-6 shadow-[0_12px_40px_rgba(139,26,26,0.06)] h-fit lg:sticky lg:top-[calc(var(--site-header-height,5.5rem)+1.5rem)]"
        >
          <div className="flex flex-col items-center text-center mb-6">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-[#8b1a1a]/15 mb-4">
              <img src={p.avatar} alt={p.name} className="w-full h-full object-cover" />
            </div>
            <h2 className="font-display text-xl font-bold text-[#8b1a1a] italic">{p.name}</h2>
            <p className="text-xs text-[#8b1a1a]/50 font-body mt-1">Member since {p.memberSince}</p>
          </div>
          <div className="mb-6 space-y-3 font-body text-sm text-[#4A2511]">
            {user.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#7E1E1E]/50" />
                {user.email}
              </p>
            )}
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#8b1a1a]/40" /> {p.email}
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#8b1a1a]/40" /> {p.mobile}
            </p>
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#8b1a1a]/40" /> {p.location}
            </p>
          </div>
          <nav className="space-y-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 font-body text-sm transition-colors",
                  tab === id
                    ? "bg-[#8b1a1a] text-white"
                    : "text-[#4A2511]/75 hover:bg-[#8b1a1a]/5",
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </nav>
          <Link
            to="/account"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#7E1E1E]/15 py-2.5 font-body text-sm font-medium text-[#7E1E1E] hover:bg-[#7E1E1E]/5"
          >
            Full account settings
            <ChevronRight className="h-4 w-4" />
          </Link>
        </motion.aside>

        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {tab === "overview" && (
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                {
                  label: "Orders",
                  value: ordersLoading ? "…" : String(orders.length),
                  href: undefined as string | undefined,
                },
                { label: "Mobile", value: user.mobileNumber, href: undefined },
                { label: "Wishlist", value: "View", href: "/wishlist" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 hover:shadow-md transition-shadow"
                >
                  <p className="text-xs uppercase tracking-wider text-[#8b1a1a]/45 font-body">
                    {stat.label}
                  </p>
                  {stat.href ? (
                    <Link to={stat.href} className="font-display text-2xl font-bold text-[#8b1a1a] mt-1">
                      {stat.value} →
                    </Link>
                  ) : (
                    <p className="font-display text-2xl font-bold text-[#8b1a1a] mt-1">{stat.value}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-4">
              {MOCK_ORDERS.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 flex flex-wrap items-center justify-between gap-4 hover:border-[#8b1a1a]/20 transition-colors"
                >
                  <div>
                    <p className="font-body font-semibold text-[#4A2511]">{order.id}</p>
                    <p className="text-sm text-[#8b1a1a]/50 font-body mt-1">{order.items}</p>
                    <p className="text-xs text-[#8b1a1a]/40 font-body mt-1">{order.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-[#8b1a1a]/10 text-[#8b1a1a]">
                      {order.status}
                    </span>
                    <p className="font-display font-bold text-[#8b1a1a] mt-2">
                      ₹{order.total.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              )}
              {!ordersLoading && orders.length === 0 && (
                <div className="rounded-2xl border border-[#7E1E1E]/10 bg-white p-8 text-center">
                  <Package className="mx-auto mb-3 h-10 w-10 text-[#7E1E1E]/30" />
                  <p className="font-body text-[#4A2511]/75">No orders yet.</p>
                  <Link
                    to="/"
                    className="mt-4 inline-block font-body text-sm font-semibold text-[#7E1E1E] hover:underline"
                  >
                    Start shopping
                  </Link>
                </div>
              )}
              {!ordersLoading &&
                orders.map((order) => (
                  <div
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#7E1E1E]/10 bg-white p-5 transition-colors hover:border-[#7E1E1E]/20"
                  >
                    <div>
                      <p className="font-body font-semibold text-[#4A2511]">Order #{order._id.slice(-8)}</p>
                      <p className="mt-1 font-body text-sm text-[#4A2511]/65">
                        {order.items?.length
                          ? `${order.items.length} item(s)`
                          : "Order details"}
                      </p>
                      {order.createdAt && (
                        <p className="mt-1 font-body text-xs text-[#4A2511]/50">
                          {new Date(order.createdAt).toLocaleDateString("en-IN")}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="inline-block rounded-full bg-[#7E1E1E]/10 px-2.5 py-1 text-[10px] font-bold uppercase text-[#7E1E1E]">
                        {order.status || "Pending"}
                      </span>
                      {order.totalAmount != null && (
                        <p className="mt-2 font-display font-bold text-[#7E1E1E]">
                          ₹{order.totalAmount.toLocaleString("en-IN")}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {tab === "designs" && (
            <div className="space-y-4">
              {MOCK_SAVED_DESIGNS.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 flex justify-between items-center"
                >
                  <div>
                    <p className="font-body font-semibold text-[#4A2511]">{d.title}</p>
                    <p className="text-xs text-[#8b1a1a]/50 font-body">{d.date}</p>
                  </div>
                  <span className="text-xs font-bold uppercase text-[#8b1a1a]">{d.status}</span>
                </div>
              ))}
              <Link
                to="/custom-design"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#8b1a1a] font-body hover:gap-3 transition-all"
              >
                Request custom design <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {tab === "wishlist" && (
            <div className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-8 text-center">
              <Heart className="w-12 h-12 text-[#8b1a1a]/25 mx-auto mb-4" />
              <p className="font-body text-[#4A2511]/70 mb-4">View and manage your saved products</p>
              <Link
                to="/wishlist"
                className="inline-flex px-6 py-3 rounded-xl bg-[#8b1a1a] text-white font-body font-semibold text-sm"
              >
                Open Wishlist
              </Link>
            </div>
          )}

          {tab === "settings" && (
            <div className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-6 space-y-4">
              {["Edit profile", "Change password", "Notification preferences", "Privacy"].map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    className="w-full flex items-center justify-between py-3 border-b border-[#8b1a1a]/8 last:border-0 text-left font-body text-sm text-[#4A2511] hover:text-[#8b1a1a]"
                  >
                    {item}
                    <ChevronRight className="w-4 h-4 text-[#8b1a1a]/30" />
                  </button>
                ),
              )}
              <p className="text-xs text-[#8b1a1a]/40 font-body pt-2">
                Settings sync with your account when backend is connected.
              </p>
            </div>
          )}
        </motion.div>
      </div>
    </PageLayout>
  );
};

export default ProfilePage;
