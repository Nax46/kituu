import { getApiUrl } from "@/lib/api";

/** OnCanvas storefront light theme — matches oncanvas.in */
export const ADMIN_PAGE_BG = "min-h-full bg-[#fffaf8]";

export const ADMIN_SHELL_BG = "min-h-screen bg-[#fffaf8] text-[#4A2511]";

export const ADMIN_INPUT =
  "w-full h-10 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 text-sm font-body text-[#4A2511] placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-[#8b1a1a]/20 focus:border-[#8b1a1a]/35";

export const ADMIN_TEXTAREA = `${ADMIN_INPUT} min-h-[100px] py-2`;

export const ADMIN_CARD =
  "rounded-2xl border border-[#8b1a1a]/12 bg-white p-4 sm:p-5 shadow-[0_8px_28px_rgba(139,26,26,0.06)]";

export const ADMIN_BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b1a1a] px-4 py-2.5 text-sm font-body font-semibold text-white shadow-[0_8px_24px_rgba(139,26,26,0.2)] hover:bg-[#6c1212] disabled:opacity-60 transition-colors";

export const ADMIN_BTN_GHOST =
  "inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/15 bg-white px-3 py-2 text-sm font-body text-[#4A2511] hover:bg-[#8b1a1a]/5 hover:border-[#8b1a1a]/25 transition-colors";

export const ADMIN_HEADING = "font-display text-2xl sm:text-3xl text-[#4A2511] font-medium";
export const ADMIN_SUBHEADING = "mt-1 text-sm font-body text-muted-foreground";

export const ADMIN_TEXT = "text-[#4A2511]";
export const ADMIN_TEXT_MUTED = "text-muted-foreground";
export const ADMIN_TEXT_LABEL = "text-xs uppercase tracking-wider text-muted-foreground font-body";

export const ADMIN_DIALOG = "bg-white border border-[#8b1a1a]/12 text-[#4A2511] shadow-xl";

export const ADMIN_LOADER = "text-[#8b1a1a]";

export const ADMIN_SIDEBAR =
  "flex flex-col border-r border-[#8b1a1a]/10 bg-white";

export const ADMIN_HEADER =
  "h-16 px-4 sm:px-6 border-b border-[#8b1a1a]/10 bg-white/95 backdrop-blur-md flex items-center justify-between sticky top-0 z-30";

export const ADMIN_NAV_ACTIVE =
  "bg-[#8b1a1a] text-white shadow-[0_4px_16px_rgba(139,26,26,0.2)]";

export const ADMIN_NAV_INACTIVE =
  "text-[#4A2511]/85 hover:bg-[#8b1a1a]/8 hover:text-[#8b1a1a]";

export const ADMIN_BTN_OUTLINE =
  "inline-flex items-center gap-1.5 rounded-xl border border-[#8b1a1a]/20 bg-transparent px-3 py-2 text-sm font-body font-medium text-[#8b1a1a] hover:bg-[#8b1a1a]/5 hover:border-[#8b1a1a]/30 transition-colors";

export const ADMIN_BADGE =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold font-body";

export const ADMIN_TABLE = "w-full text-left text-sm font-body border-collapse";
export const ADMIN_TABLE_HEAD = "border-b border-border/60 bg-muted/30 text-muted-foreground text-xs uppercase tracking-wider";
export const ADMIN_TABLE_ROW = "border-b border-border/40 hover:bg-muted/10 transition-colors";
export const ADMIN_TABLE_CELL = "p-3 align-middle";

export function resolveMediaUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http") || url.startsWith("data:")) return url;
  const api = getApiUrl().replace(/\/api\/?$/, "");
  return `${api}${url.startsWith("/") ? url : `/${url}`}`;
}

export const ORDER_STATUSES = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Processing" },
  { value: "packed", label: "Packed" },
  { value: "shipped", label: "Shipped" },
  { value: "out_for_delivery", label: "Out For Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export const CUSTOM_DESIGN_STATUSES = [
  { value: "received", label: "Received" },
  { value: "under_review", label: "Under Review" },
  { value: "quoted", label: "Quoted" },
  { value: "approved", label: "Approved" },
  { value: "in_production", label: "In Production" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
];

export function formatAdminError(err: unknown, fallback = "Request failed"): string {
  if (err instanceof Error) return err.message;
  return fallback;
}
