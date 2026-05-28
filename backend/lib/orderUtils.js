const ORDER_STEPS = [
  { key: "confirmed", label: "Order Placed" },
  { key: "processing", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const CANCELLABLE = new Set(["pending", "confirmed", "processing", "created"]);

const normalizeStatus = (status) => {
  const s = String(status || "pending").toLowerCase();
  if (s === "paid" || s === "created") return "confirmed";
  if (s === "failed") return "cancelled";
  return s;
};

const stepIndex = (status) => {
  const s = normalizeStatus(status);
  if (s === "cancelled") return -1;
  const idx = ORDER_STEPS.findIndex((step) => step.key === s);
  return idx >= 0 ? idx : 0;
};

const buildTimeline = (order) => {
  const current = normalizeStatus(order.status);
  if (current === "cancelled") {
    return [
      { key: "confirmed", label: "Order Placed", completed: true, active: false },
      { key: "cancelled", label: "Cancelled", completed: true, active: true },
    ];
  }

  const idx = stepIndex(current);
  return ORDER_STEPS.map((step, i) => ({
    key: step.key,
    label: step.label,
    completed: i <= idx,
    active: i === idx,
  }));
};

const pushStatusHistory = (order, status, note = "") => {
  const normalized = normalizeStatus(status);
  const entry = {
    status: normalized,
    label: ORDER_STEPS.find((s) => s.key === normalized)?.label || normalized,
    at: new Date(),
    note,
  };
  if (!order.statusHistory) order.statusHistory = [];
  const last = order.statusHistory[order.statusHistory.length - 1];
  if (last?.status !== normalized) {
    order.statusHistory.push(entry);
  }
};

const generateTrackingId = () => `OC${Date.now().toString(36).toUpperCase().slice(-8)}`;

const formatOrderResponse = (order) => {
  const doc = order.toObject ? order.toObject() : { ...order };
  const status = normalizeStatus(doc.status);
  return {
    ...doc,
    status,
    timeline: buildTimeline(doc),
    canCancel: CANCELLABLE.has(status) && status !== "cancelled",
    canTrack: status !== "cancelled" && status !== "pending",
    trackingId: doc.trackingId || null,
    estimatedDelivery: doc.estimatedDelivery || null,
  };
};

module.exports = {
  ORDER_STEPS,
  CANCELLABLE,
  normalizeStatus,
  buildTimeline,
  pushStatusHistory,
  generateTrackingId,
  formatOrderResponse,
};
