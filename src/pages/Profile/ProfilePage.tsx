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
          className="h-fit rounded-2xl border border-[#7E1E1E]/12 bg-white p-6 shadow-[0_12px_40px_rgba(126,30,30,0.06)] lg:sticky lg:top-[calc(var(--site-header-height,5.5rem)+1.5rem)]"
        >
          <div className="mb-6 flex flex-col items-center text-center">
            <Avatar className="mb-4 h-24 w-24 border-4 border-[#7E1E1E]/15">
              <AvatarImage src={user.profile?.avatar} alt={user.name} />
              <AvatarFallback className="bg-[#7E1E1E] text-lg text-[#FDF9F6]">
                {initials}
              </AvatarFallback>
            </Avatar>
            <h2 className="font-display text-xl font-bold italic text-[#7E1E1E]">{user.name}</h2>
            <p className="mt-1 font-body text-xs text-[#4A2511]/65">
              Member since {formatMemberSince(user.createdAt)}
            </p>
          </div>
          <div className="mb-6 space-y-3 font-body text-sm text-[#4A2511]">
            {user.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#7E1E1E]/50" />
                {user.email}
              </p>
            )}
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-[#7E1E1E]/50" />
              {user.mobileNumber}
            </p>
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7E1E1E]/50" />
              <span>{location}</span>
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
                    ? "bg-[#7E1E1E] text-white"
                    : "text-[#4A2511]/80 hover:bg-[#7E1E1E]/8",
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
                  className="rounded-2xl border border-[#7E1E1E]/10 bg-white p-5 transition-shadow hover:shadow-md"
                >
                  <p className="font-body text-xs uppercase tracking-wider text-[#7E1E1E]/50">
                    {stat.label}
                  </p>
                  {stat.href ? (
                    <Link
                      to={stat.href}
                      className="mt-1 font-display text-2xl font-bold text-[#7E1E1E]"
                    >
                      {stat.value} →
                    </Link>
                  ) : (
                    <p className="mt-1 font-display text-2xl font-bold text-[#7E1E1E]">{stat.value}</p>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === "orders" && (
            <div className="space-y-4">
              {ordersLoading && (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-7 w-7 animate-spin text-[#7E1E1E]/50" />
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
            <div className="rounded-2xl border border-[#7E1E1E]/10 bg-white p-8 text-center">
              <Palette className="mx-auto mb-4 h-10 w-10 text-[#7E1E1E]/30" />
              <p className="font-body text-[#4A2511]/75">No saved designs yet.</p>
              <Link
                to="/custom-design"
                className="mt-4 inline-flex items-center gap-2 font-body text-sm font-semibold text-[#7E1E1E] hover:gap-3 transition-all"
              >
                Request custom design <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {tab === "wishlist" && (
            <div className="rounded-2xl border border-[#7E1E1E]/10 bg-white p-8 text-center">
              <Heart className="mx-auto mb-4 h-12 w-12 text-[#7E1E1E]/25" />
              <p className="mb-4 font-body text-[#4A2511]/75">View and manage your saved products</p>
              <Link
                to="/wishlist"
                className="inline-flex rounded-xl bg-[#7E1E1E] px-6 py-3 font-body text-sm font-semibold text-white"
              >
                Open Wishlist
              </Link>
            </div>
          )}

          {tab === "settings" && (
            <div className="space-y-3 rounded-2xl border border-[#7E1E1E]/10 bg-white p-6">
              <Link
                to="/account?tab=profile"
                className="flex w-full items-center justify-between border-b border-[#7E1E1E]/8 py-3 font-body text-sm text-[#4A2511] hover:text-[#7E1E1E]"
              >
                Edit profile
                <ChevronRight className="h-4 w-4 text-[#7E1E1E]/30" />
              </Link>
              <Link
                to="/account?tab=address"
                className="flex w-full items-center justify-between border-b border-[#7E1E1E]/8 py-3 font-body text-sm text-[#4A2511] hover:text-[#7E1E1E]"
              >
                Delivery address
                <ChevronRight className="h-4 w-4 text-[#7E1E1E]/30" />
              </Link>
              <Link
                to="/account?tab=security"
                className="flex w-full items-center justify-between py-3 font-body text-sm text-[#4A2511] hover:text-[#7E1E1E]"
              >
                Change password
                <ChevronRight className="h-4 w-4 text-[#7E1E1E]/30" />
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </PageLayout>
  );
};

export default ProfilePage;
