import { cn } from "@/lib/utils";
import type { OrderStatus, PaymentStatus } from "@/types/order";

const orderStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  confirmed: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  processing: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
  packed: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20",
  shipped: "bg-purple-500/10 text-purple-700 border-purple-500/20",
  out_for_delivery: "bg-purple-500/10 text-purple-700 border-purple-500/20",
  delivered: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  cancelled: "bg-rose-500/10 text-rose-700 border-rose-500/20",
};

const paymentStyles: Record<PaymentStatus, string> = {
  paid: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  pending: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  failed: "bg-rose-500/10 text-rose-700 border-rose-500/20",
  refunded: "bg-slate-500/10 text-slate-700 border-slate-500/20",
};

function formatStatus(status: string) {
  return status
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function OrderStatusBadge({ status, className }: { status: OrderStatus | string; className?: string }) {
  const safeStatus = (status in orderStyles ? status : "pending") as OrderStatus;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider font-body",
        orderStyles[safeStatus],
        className,
      )}
    >
      {formatStatus(safeStatus)}
    </span>
  );
}

export function PaymentStatusBadge({ status, className }: { status: PaymentStatus | string; className?: string }) {
  const safeStatus = (status in paymentStyles ? status : "pending") as PaymentStatus;
  const label =
    safeStatus === "paid"
      ? "Paid"
      : safeStatus === "pending"
        ? "Payment Pending"
        : safeStatus === "failed"
          ? "Payment Failed"
          : "Refunded";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] sm:text-xs font-bold uppercase tracking-wider font-body",
        paymentStyles[safeStatus],
        className,
      )}
    >
      {label}
    </span>
  );
}
