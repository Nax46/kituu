import { Check, Circle, Package, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CustomerOrder, OrderStatus } from "@/types/order";

const FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

function statusIndex(status: OrderStatus): number {
  if (status === "cancelled") return -1;
  return FLOW.indexOf(status);
}

function iconFor(status: OrderStatus) {
  if (status === "packed") return Package;
  if (status === "shipped" || status === "out_for_delivery" || status === "delivered") return Truck;
  return Circle;
}

export default function OrderTimeline({ order }: { order: CustomerOrder }) {
  const current = statusIndex(order.status);
  const isCancelled = order.status === "cancelled";
  const steps = isCancelled ? (["pending", "cancelled"] as const) : FLOW;

  return (
    <div className="rounded-2xl border border-[#8b1a1a]/10 bg-white p-4 sm:p-5">
      <p className="text-xs uppercase tracking-[0.2em] text-[#8b1a1a]/55 font-body mb-4">Tracking timeline</p>
      <div className="space-y-3">
        {steps.map((s) => {
          const idx = statusIndex(s as OrderStatus);
          const done = !isCancelled && current >= 0 && idx >= 0 && current >= idx;
          const active = !isCancelled && idx === current;
          const Icon = iconFor(s as OrderStatus);
          const event = order.timeline?.find((e) => e.status === s);

          return (
            <div key={s} className="flex items-start gap-3">
              <div
                className={cn(
                  "w-9 h-9 rounded-full border flex items-center justify-center shrink-0",
                  done
                    ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700"
                    : active
                      ? "bg-[#8b1a1a]/10 border-[#8b1a1a]/25 text-[#8b1a1a]"
                      : isCancelled && s === "cancelled"
                        ? "bg-rose-500/10 border-rose-500/25 text-rose-700"
                        : "bg-[#4A2511]/5 border-[#8b1a1a]/10 text-[#4A2511]/55",
                )}
              >
                {done ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1 pt-1">
                <p className={cn("font-body font-semibold text-sm", active ? "text-[#8b1a1a]" : "text-[#4A2511]")}>
                  {s.split("_").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")}
                </p>
                <p className="font-body text-xs text-[#4A2511]/55">
                  {event?.atISO
                    ? new Date(event.atISO).toLocaleString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : done
                      ? "Completed"
                      : active
                        ? "In progress"
                        : "Upcoming"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
