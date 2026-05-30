import type { CustomerOrder } from "@/types/order";

export default function OrderCancellationInfo({ order }: { order: CustomerOrder }) {
  if (order.status !== "cancelled") return null;

  const cancelledLabel = order.cancelledAt
    ? new Date(order.cancelledAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4 sm:p-5 space-y-2">
      <p className="text-xs uppercase tracking-[0.2em] text-rose-700/80 font-body">Cancellation</p>
      {cancelledLabel ? (
        <p className="font-body text-sm text-[#4A2511]">
          <span className="font-semibold">Cancelled on:</span> {cancelledLabel}
        </p>
      ) : null}
      {order.cancellationReason ? (
        <p className="font-body text-sm text-[#4A2511]">
          <span className="font-semibold">Reason:</span> {order.cancellationReason}
        </p>
      ) : null}
      {order.refundStatus && order.refundStatus !== "none" ? (
        <p className="font-body text-sm text-[#4A2511]">
          <span className="font-semibold">Refund:</span>{" "}
          {order.refundStatus === "processed" ? "Processed" : "Pending"}
        </p>
      ) : null}
    </div>
  );
}
