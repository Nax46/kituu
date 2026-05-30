import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import {
  fetchAdminNotifications,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from "@/lib/adminApi";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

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
          className="relative inline-flex items-center justify-center rounded-xl border border-[#E8D5C4]/20 p-2 text-[#E8D5C4] hover:bg-[#E8D5C4]/5"
          aria-label="Admin notifications"
        >
          <Bell className="w-4 h-4" />
          {unread > 0 ? (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-[#7E1E1E] text-[10px] font-bold text-white flex items-center justify-center px-1">
              {unread > 9 ? "9+" : unread}
            </span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[min(92vw,360px)] bg-[#1B110F] border-[#E8D5C4]/15 text-[#F5EDE4] p-0"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8D5C4]/10">
          <p className="font-body font-semibold text-sm">Notifications</p>
          {unread > 0 ? (
            <button
              type="button"
              className="text-xs text-[#D9B8A0] hover:underline"
              onClick={() => {
                void markAllAdminNotificationsRead().then(load);
              }}
            >
              Mark all read
            </button>
          ) : null}
        </div>
        <div className="max-h-80 overflow-y-auto">
          {rows.length === 0 ? (
            <p className="p-4 text-sm text-[#E8D5C4]/60">No notifications yet</p>
          ) : (
            rows.map((n) => (
              <Link
                key={n._id}
                to={n.href || "#"}
                onClick={() => {
                  if (!n.isRead) void markRead(n._id);
                  setOpen(false);
                }}
                className={`block px-4 py-3 border-b border-[#E8D5C4]/5 hover:bg-[#E8D5C4]/5 ${!n.isRead ? "bg-[#7E1E1E]/10" : ""}`}
              >
                <p className="text-sm font-semibold text-white">{n.title}</p>
                <p className="text-xs text-[#E8D5C4]/70 mt-0.5">{n.message}</p>
              </Link>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
