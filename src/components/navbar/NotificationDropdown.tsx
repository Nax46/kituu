import { Link } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useNotifications } from "@/context/NotificationContext";
import { useAuth } from "@/context/AuthContext";

const dropdownContentClass =
  "z-[10001] font-body nav-dropdown-panel rounded-xl p-1.5 border border-[#E8D5C4]/15 bg-[#2a1810] shadow-[0_12px_40px_rgba(26,14,8,0.4)]";

const dropdownItemClass =
  "cursor-pointer text-[#F5EDE4] focus:bg-[#3d2418] focus:text-[#E8D5C4] rounded-lg transition-colors duration-200 type-nav";

export default function NotificationDropdown({ className }: { className?: string }) {
  const { isAuthenticated } = useAuth();
  const { notifications, unreadCount, markRead, markAllRead, loading } = useNotifications();

  if (!isAuthenticated) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className={cn("nav-icon-btn relative", className)} aria-label="Notifications">
          <Bell className="w-5 h-5 text-current" strokeWidth={1.75} />
          {unreadCount > 0 && (
            <span className="nav-badge animate-in zoom-in duration-200">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn(dropdownContentClass, "w-[min(92vw,360px)]")}>
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <DropdownMenuLabel className="font-display font-semibold text-[#E8D5C4] p-0">
            Notifications
          </DropdownMenuLabel>
          <button
            type="button"
            onClick={() => markAllRead()}
            className="inline-flex items-center gap-1.5 text-[11px] font-body text-[#E8D5C4]/80 hover:text-[#E8D5C4]"
          >
            <CheckCheck className="w-4 h-4" /> Mark all read
          </button>
        </div>
        <DropdownMenuSeparator className="bg-[#E8D5C4]/12" />
        <div className="max-h-[360px] overflow-y-auto overscroll-contain pr-1">
          {loading ? (
            <div className="px-3 py-8 text-center text-sm text-[#E8D5C4]/70">Loading...</div>
          ) : notifications.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-[#E8D5C4]/70">No notifications</div>
          ) : (
            notifications.slice(0, 12).map((n) => (
              <DropdownMenuItem
                key={n._id}
                className={cn(dropdownItemClass, "items-start gap-2 py-2.5")}
                onClick={() => markRead(n._id)}
              >
                <div className={cn("mt-1 w-2 h-2 rounded-full shrink-0", n.isRead ? "bg-transparent" : "bg-[#d4b896]")} />
                <div className="min-w-0">
                  <p className="font-body font-semibold text-sm leading-snug text-[#F5EDE4]">{n.title}</p>
                  <p className="mt-1 text-xs text-[#E8D5C4]/70 line-clamp-2">{n.message}</p>
                  {n.href && (
                    <Link to={n.href} className="mt-1 inline-block text-xs text-[#d4b896] hover:underline">
                      Open
                    </Link>
                  )}
                </div>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
