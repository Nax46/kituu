import { authFetch, getApiUrl } from "@/lib/api";

export async function subscribeStockNotification(productId: number, email: string) {
  const token = localStorage.getItem("canvas_token") || sessionStorage.getItem("canvas_token");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${getApiUrl()}/stock-notifications`, {
    method: "POST",
    headers,
    body: JSON.stringify({ productId, email }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.message || "Could not subscribe");
  return json;
}
