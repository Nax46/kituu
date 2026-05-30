import { getApiUrl } from "@/lib/api";

/** OnCanvas storefront-aligned admin design tokens */
export const ADMIN_PAGE_BG =
  "min-h-full bg-gradient-to-br from-[#140c0a] via-[#1B110F] to-[#2a1510]";

export const ADMIN_INPUT =
  "w-full h-10 rounded-xl border border-[#8b1a1a]/20 bg-[#140c0a]/80 px-3 text-sm font-body text-[#F5EDE4] placeholder:text-[#E8D5C4]/40 focus:outline-none focus:ring-2 focus:ring-[#8b1a1a]/45 focus:border-[#8b1a1a]/40";

export const ADMIN_CARD =
  "rounded-2xl border border-[#8b1a1a]/12 bg-[#1B110F]/90 backdrop-blur-sm p-4 sm:p-5 shadow-[0_12px_40px_rgba(0,0,0,0.25)]";

export const ADMIN_BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8b1a1a] to-[#6c1818] px-4 py-2.5 text-sm font-body font-semibold text-white shadow-[0_8px_24px_rgba(139,26,26,0.35)] hover:from-[#7E1E1E] hover:to-[#5a1414] disabled:opacity-60 transition-colors";

export const ADMIN_BTN_GHOST =
  "inline-flex items-center gap-1.5 rounded-xl border border-[#E8D5C4]/20 bg-transparent px-3 py-2 text-sm font-body text-[#E8D5C4] hover:bg-[#8b1a1a]/10 hover:border-[#8b1a1a]/30 transition-colors";

export const ADMIN_HEADING = "font-display text-2xl sm:text-3xl text-white italic";
export const ADMIN_SUBHEADING = "mt-1 text-sm font-body text-[#E8D5C4]/65";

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
