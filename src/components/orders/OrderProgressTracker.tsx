import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CustomerOrder, OrderStatus } from "@/types/order";

const STEPS = [
  { key: "placed", label: "Order Placed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
] as const;

function stepIndex(status: OrderStatus): number {
  if (status === "cancelled") return -1;
  if (status === "pending" || status === "confirmed" || status === "processing") return 0;
  if (status === "packed") return 1;
  if (status === "shipped" || status === "out_for_delivery") return 2;
  if (status === "delivered") return 3;
  return 0;
}

export default function OrderProgressTracker({ order, compact = false }: { order: CustomerOrder; compact?: boolean }) {
  const current = stepIndex(order.status);
  const isCancelled = order.status === "cancelled";

  if (isCancelled) {
    return (
      <div className={cn("rounded-xl border border-rose-500/20 bg-rose-500/5", compact ? "p-3" : "p-4")}>
        <p className="text-xs font-body font-semibold text-rose-700">Order Cancelled</p>
      </div>
    );
  }

  return (
    <div className={cn(compact ? "py-1" : "py-2")}>
      <div className="flex items-center">
        {STEPS.map((step, idx) => {
          const done = current >= idx;
          const active = current === idx;
          return (
            <div key={step.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1 min-w-0">
                <div
                  className={cn(
                    "rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                    compact ? "w-6 h-6" : "w-8 h-8",
                    done
                      ? "bg-emerald-500 border-emerald-500 text-white"
                      : active
                        ? "bg-[#8b1a1a]/10 border-[#8b1a1a] text-[#8b1a1a]"
                        : "bg-[#FDF9F6] border-[#8b1a1a]/15 text-[#4A2511]/35",
                  )}
                >
                  {done ? (
                    <Check className={cn(compact ? "w-3 h-3" : "w-4 h-4")} />
                  ) : (
                    <span className={cn("rounded-full bg-current", compact ? "w-1.5 h-1.5" : "w-2 h-2")} />
                  )}
                </div>
                <p
                  className={cn(
                    "font-body text-center leading-tight",
                    compact ? "text-[9px] max-w-[52px]" : "text-[10px] sm:text-xs max-w-[72px]",
                    done || active ? "text-[#4A2511] font-semibold" : "text-[#4A2511]/45",
                  )}
                >
                  {step.label}
                </p>
              </div>
              {idx < STEPS.length - 1 ? (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-1 sm:mx-2 mb-4 sm:mb-5 rounded-full",
                    current > idx ? "bg-emerald-500" : "bg-[#8b1a1a]/10",
                  )}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
