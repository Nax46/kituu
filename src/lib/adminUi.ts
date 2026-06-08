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
/**
 * Admin design tokens — matches storefront Account Settings:
 * cream background, white cards, burgundy primary, serif headings.
 */
export const ADMIN_SHELL = "min-h-screen bg-background text-foreground";

export const ADMIN_PAGE_BG = "min-h-full";

export const ADMIN_LAYOUT_CONTAINER =
  "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10";

export const ADMIN_LAYOUT_ROW =
  "flex flex-col lg:flex-row lg:items-start gap-6 lg:gap-8";

export const ADMIN_SIDEBAR =
  "hidden lg:block lg:w-72 shrink-0 h-fit lg:sticky lg:top-6 lg:self-start";

export const ADMIN_CONTENT = "flex-1 min-w-0";

export const ADMIN_HEADER =
  "h-14 sm:h-16 px-4 sm:px-6 border-b border-border/60 bg-card/95 backdrop-blur-sm flex items-center justify-between sticky top-0 z-30 shadow-sm";

export const ADMIN_INPUT =
  "w-full h-10 rounded-xl border border-border bg-background px-3 text-sm font-body text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/25 focus:border-primary/40";

export const ADMIN_CARD =
  "rounded-2xl border border-border/60 bg-card p-4 sm:p-5 shadow-sm";

export const ADMIN_BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-body font-semibold text-primary-foreground shadow-sm hover:bg-primary/90 disabled:opacity-60 transition-colors";

export const ADMIN_BTN_GHOST =
  "inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-sm font-body text-foreground hover:bg-muted/60 transition-colors";

export const ADMIN_BTN_OUTLINE =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-primary/25 bg-primary/5 px-4 py-2.5 text-sm font-body font-medium text-primary hover:bg-primary/10 transition-colors";

export const ADMIN_HEADING =
  "font-display text-2xl sm:text-3xl font-light text-foreground tracking-tight";

export const ADMIN_PAGE_TITLE =
  "font-display text-3xl md:text-4xl font-light text-foreground";

export const ADMIN_EYEBROW =
  "text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-body mb-2";

export const ADMIN_SUBHEADING = "mt-1 text-sm font-body text-muted-foreground";

export const ADMIN_LABEL = "text-xs font-body font-medium text-muted-foreground";
export const ADMIN_TEXT_LABEL = ADMIN_LABEL;

export const ADMIN_NAV_WRAP = "bg-card border border-border/60 rounded-2xl overflow-hidden shadow-sm";

export const ADMIN_NAV_ITEM =
  "w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all border-b border-border/30 last:border-0";

export const ADMIN_NAV_ACTIVE = "bg-primary/8 text-primary";

export const ADMIN_NAV_IDLE = "hover:bg-muted/50 text-foreground/80";

export const ADMIN_NAV_ICON_ACTIVE =
  "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-primary text-primary-foreground";

export const ADMIN_NAV_ICON_IDLE =
  "w-9 h-9 rounded-lg flex items-center justify-center shrink-0 bg-muted text-muted-foreground";

export const ADMIN_PROFILE_CARD =
  "bg-card border border-border/60 rounded-2xl p-5 shadow-sm mb-4";

export const ADMIN_TABLE = "w-full text-sm font-body text-left border-collapse";

export const ADMIN_TABLE_HEAD =
  "text-xs uppercase tracking-wider text-muted-foreground border-b border-border/60";

export const ADMIN_TABLE_ROW = "border-b border-border/40 hover:bg-muted/30 transition-colors";

export const ADMIN_TABLE_CELL = "py-3 px-3 text-foreground";

export const ADMIN_BADGE =
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-body font-semibold uppercase tracking-wider";

export function resolveMediaUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http") || url.startsWith("data:")) return url;

  const normalized = url.startsWith("/") ? url : `/${url}`;

  // Static catalog assets ship with the storefront (Vercel), not the API host.
  if (
    normalized.startsWith("/products/") ||
    normalized.startsWith("/images/") ||
    normalized.startsWith("/blog/") ||
    normalized.startsWith("/favicon") ||
    normalized.startsWith("/og-")
  ) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://www.oncanvas.in";
    return `${origin}${normalized}`;
  }

  const api = getApiUrl().replace(/\/api\/?$/, "");
  return `${api}${normalized}`;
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
  { value: "quotation_sent", label: "Quotation Sent" },
  { value: "approved", label: "Approved" },
  { value: "in_production", label: "In Production" },
  { value: "ready", label: "Ready" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export function formatAdminError(err: unknown, fallback = "Request failed"): string {
  if (err instanceof Error) return err.message;
  return fallback;
}
