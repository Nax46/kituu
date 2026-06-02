import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import {
  fetchAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from "@/lib/adminApi";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ADMIN_CARD } from "@/lib/adminUi";

interface AdminNotificationRow {
  _id: string;
  title: string;
  message: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

export default function AdminNotifications() {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState<AdminNotificationRow[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    try {
      const data = await fetchAdminNotifications();
      setRows((data.notifications as AdminNotificationRow[]) || []);
      setUnread(data.unreadCount || 0);
    } catch {
      setRows([]);
      setUnread(0);
    }
  }, []);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 60000);
    return () => clearInterval(t);
  }, [load]);

  const markRead = async (id: string) => {
    await markAdminNotificationRead(id);
    void load();
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative inline-flex items-center justify-center rounded-xl border border-[#8b1a1a]/15 p-2 text-[#4A2511] hover:bg-[#8b1a1a]/5 bg-white"
          className="relative inline-flex items-center justify-center rounded-xl border border-border bg-card p-2 text-foreground hover:bg-muted/50 transition-colors"
          aria-label="Admin notifications"
        >
          <Bell className="w-4 h-4" />
          {unread > 0 ? (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-[#8b1a1a] text-[10px] font-bold text-white flex items-center justify-center px-1">
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center px-1">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(92vw,360px)] bg-white border border-[#8b1a1a]/12 text-[#4A2511] p-0 shadow-xl"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#8b1a1a]/10">
          <p className="font-body font-semibold text-sm text-[#4A2511]">Notifications</p>
          {unread > 0 ? (
            <button
              type="button"
              className="text-xs text-[#8b1a1a] hover:underline font-body"
              onClick={() => {
                void markAllAdminNotificationsRead().then(load);
              }}
        className="w-80 p-0 border-border/60 bg-card shadow-lg rounded-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <p className="font-body text-sm font-semibold text-foreground">Notifications</p>
          {unread > 0 ? (
            <button
              type="button"
              onClick={() => void markAllAdminNotificationsRead().then(load)}
              className="text-xs font-body text-primary hover:underline"
            >
              Mark all read
            </button>
          ) : null}
        </div>
        <div className="max-h-72 overflow-y-auto">
          {rows.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">No notifications yet</p>
            <p className="px-4 py-6 text-sm text-muted-foreground font-body text-center">No notifications</p>
          ) : (
            rows.map((n) => (
              <Link
                key={n._id}
                to={n.href || "#"}
                onClick={() => {
                  if (!n.isRead) void markRead(n._id);
                  setOpen(false);
                }}
                className={`block px-4 py-3 border-b border-[#8b1a1a]/8 hover:bg-[#fffaf8] ${!n.isRead ? "bg-[#8b1a1a]/5" : ""}`}
              >
                <p className="text-sm font-semibold text-[#4A2511]">{n.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
                className={`block px-4 py-3 border-b border-border/30 hover:bg-muted/40 transition-colors ${
                  !n.isRead ? "bg-primary/5" : ""
                }`}
              >
                <p className="text-sm font-body font-medium text-foreground">{n.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
              </Link>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
