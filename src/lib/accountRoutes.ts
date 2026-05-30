export function accountOrdersUrl(orderId?: string, view?: "track" | "details") {
  const params = new URLSearchParams({ tab: "orders" });
  if (orderId) params.set("orderId", orderId);
  if (view === "track") params.set("view", "track");
  return `/account?${params.toString()}`;
}
