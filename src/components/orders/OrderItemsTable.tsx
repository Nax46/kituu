import type { CustomerOrder } from "@/types/order";
import { cn } from "@/lib/utils";

export default function OrderItemsTable({ order, className }: { order: CustomerOrder; className?: string }) {
  const items = Array.isArray(order.items) ? order.items : [];

  if (items.length === 0) {
    return (
      <div className={cn("rounded-2xl border border-[#8b1a1a]/10 bg-white p-6 text-center", className)}>
        <p className="font-body text-sm text-[#4A2511]/60">No line items recorded for this order.</p>
      </div>
    );
  }

  return (
    <div className={cn("rounded-2xl border border-[#8b1a1a]/10 bg-white overflow-hidden", className)}>
      <div className="px-4 sm:px-5 py-3 border-b border-[#8b1a1a]/8 bg-[#FDF9F6]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8b1a1a]/55 font-body">Items</p>
      </div>

      <div className="sm:hidden divide-y divide-[#8b1a1a]/8">
        {items.map((it) => (
          <div key={`${it.productId}-${it.name}`} className="p-4 flex gap-3">
            <div className="w-14 h-14 rounded-xl overflow-hidden bg-[#F3EDE8] border border-[#8b1a1a]/10 shrink-0">
              {it.image ? (
                <img src={it.image} alt={it.name} className="w-full h-full object-cover" loading="lazy" />
              ) : null}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-body font-semibold text-sm text-[#4A2511] line-clamp-2">{it.name}</p>
              <p className="mt-0.5 text-[11px] font-numeric text-[#4A2511]/55">
                Qty {it.quantity} · ₹{it.price.toLocaleString("en-IN")}
              </p>
            </div>
            <p className="font-numeric font-bold text-[#8b1a1a] text-sm shrink-0">
              ₹{(it.price * it.quantity).toLocaleString("en-IN")}
            </p>
          </div>
        ))}
      </div>

      <div className="hidden sm:block">
        <table className="w-full text-sm">
          <thead className="bg-white">
            <tr className="text-left">
              <th className="px-5 py-3 text-xs uppercase tracking-wider text-[#8b1a1a]/55 font-body">Product</th>
              <th className="px-5 py-3 text-xs uppercase tracking-wider text-[#8b1a1a]/55 font-body">Qty</th>
              <th className="px-5 py-3 text-xs uppercase tracking-wider text-[#8b1a1a]/55 font-body">Price</th>
              <th className="px-5 py-3 text-xs uppercase tracking-wider text-[#8b1a1a]/55 font-body text-right">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#8b1a1a]/8">
            {items.map((it) => (
              <tr key={`${it.productId}-${it.name}`}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#F3EDE8] border border-[#8b1a1a]/10 shrink-0">
                      {it.image ? <img src={it.image} alt={it.name} className="w-full h-full object-cover" /> : null}
                    </div>
                    <p className="font-body font-semibold text-[#4A2511]">{it.name}</p>
                  </div>
                </td>
                <td className="px-5 py-4 font-numeric text-[#4A2511]/80">{it.quantity}</td>
                <td className="px-5 py-4 font-numeric text-[#4A2511]/80">₹{it.price.toLocaleString("en-IN")}</td>
                <td className="px-5 py-4 text-right font-numeric font-bold text-[#8b1a1a]">
                  ₹{(it.price * it.quantity).toLocaleString("en-IN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
