import { useNavigate } from "react-router-dom";
import {
  User,
  Package,
  MapPin,
  Lock,
  Heart,
  LogOut,
  Smartphone,
  ChevronRight,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import type { User } from "@/context/AuthContext";

export type AccountTab = "profile" | "orders" | "address" | "security" | "wishlist";

export const ACCOUNT_NAV_ITEMS: {
  id: AccountTab;
  label: string;
  icon: typeof User;
  desc: string;
}[] = [
  { id: "profile", label: "Profile", icon: User, desc: "Personal details" },
  { id: "orders", label: "My Orders", icon: Package, desc: "Order history" },
  { id: "address", label: "Address", icon: MapPin, desc: "Delivery address" },
  { id: "security", label: "Security", icon: Lock, desc: "Password & login" },
  { id: "wishlist", label: "Wishlist", icon: Heart, desc: "Saved items" },
];

interface AccountSidebarProps {
  user: User;
  activeTab: AccountTab;
  wishlistCount: number;
  onTabChange: (tab: AccountTab) => void;
  onLogout: () => void;
}

const AccountSidebar = ({
  user,
  activeTab,
  wishlistCount,
  onTabChange,
  onLogout,
}: AccountSidebarProps) => {
  const navigate = useNavigate();

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : null;

  return (
    <aside className="w-full lg:flex lg:flex-col lg:w-72 lg:h-full lg:shrink-0 lg:overflow-hidden lg:border-r lg:border-border/40 lg:px-5 lg:py-8">
      <div className="bg-card border border-border/60 rounded-2xl p-5 mb-4 shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar className="w-14 h-14 border-2 border-primary/20">
            <AvatarImage src={user.profile?.avatar} />
            <AvatarFallback className="bg-primary text-primary-foreground font-display text-lg">
              {user.name?.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-display text-lg font-medium text-foreground truncate">{user.name}</p>
            <p className="font-body text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
              <Smartphone className="w-3 h-3" />
              +91 {user.mobileNumber}
            </p>
            {memberSince && (
              <p className="text-[10px] text-muted-foreground mt-1">Member since {memberSince}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-border/50">
          <button
            type="button"
            onClick={() => onTabChange("orders")}
            className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors"
          >
            <Package className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-body text-muted-foreground">Orders</span>
          </button>
          <button
            type="button"
            onClick={() => onTabChange("wishlist")}
            className="flex flex-col items-center gap-1 p-2.5 rounded-xl bg-primary/5 hover:bg-primary/10 transition-colors"
          >
            <Heart className="w-4 h-4 text-primary" />
            <span className="text-[10px] font-body text-muted-foreground">
              Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ""}
            </span>
          </button>
        </div>
      </div>

      <nav className="bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm">
        {ACCOUNT_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-b border-border/30 last:border-0",
                isActive ? "bg-primary/8 text-primary" : "hover:bg-muted/50 text-foreground/80",
              )}
            >
              <div
                className={cn(
                  "w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0 text-left">
                <p className="font-body text-sm font-medium">{item.label}</p>
                <p className="text-[10px] text-muted-foreground">{item.desc}</p>
              </div>
              <ChevronRight
                className={cn("w-4 h-4 flex-shrink-0", isActive ? "text-primary" : "text-muted-foreground/40")}
              />
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => {
            onLogout();
            navigate("/");
          }}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-left text-destructive hover:bg-destructive/5 transition-colors border-t border-border/30"
        >
          <div className="w-9 h-9 rounded-lg flex items-center justify-center bg-destructive/10">
            <LogOut className="w-4 h-4" />
          </div>
          <span className="font-body text-sm font-medium">Logout</span>
        </button>
      </nav>
    </aside>
  );
};

export default AccountSidebar;
