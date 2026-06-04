import { getApiUrl } from "@/lib/api";
import { getAdminToken } from "@/lib/adminAuth";
import { getAuthToken } from "@/lib/api";

function openPdfBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function printPdfBlob(blob: Blob) {
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) {
    win.onload = () => {
      win.print();
    };
  }
}

export async function downloadCustomerInvoice(orderId: string): Promise<void> {
  const token = getAuthToken();
  if (!token) throw new Error("Please sign in to download your invoice");

  const res = await fetch(`${getApiUrl()}/orders/${encodeURIComponent(orderId)}/invoice`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(
      (typeof data.message === "string" && data.message) ||
        "Invoice is not available yet",
    );
  }

  const blob = await res.blob();
  openPdfBlob(blob, `invoice-${orderId}.pdf`);
}

export async function fetchAdminOrderPdf(
  orderId: string,
  type: "invoice" | "shipping-label",
  options?: { download?: boolean },
): Promise<Blob> {
  const token = getAdminToken();
  if (!token) throw new Error("Admin session expired");

  const q = options?.download ? "?download=1" : "";
  const path =
    type === "invoice"
      ? `/admin/orders/${encodeURIComponent(orderId)}/invoice${q}`
      : `/admin/orders/${encodeURIComponent(orderId)}/shipping-label${q}`;

  const res = await fetch(`${getApiUrl()}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    const text = await res.text();
    let message = "Failed to load document";
    try {
      const data = JSON.parse(text);
      if (typeof data.message === "string") message = data.message;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }

  return res.blob();
}

export async function generateAdminInvoice(orderId: string, force = false): Promise<void> {
  const token = getAdminToken();
  if (!token) throw new Error("Admin session expired");

  const res = await fetch(
    `${getApiUrl()}/admin/orders/${encodeURIComponent(orderId)}/invoice/generate`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ force }),
    },
  );

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Invoice generation failed");
}

export async function generateAdminShippingLabel(orderId: string, force = false): Promise<void> {
  const token = getAdminToken();
  if (!token) throw new Error("Admin session expired");

  const res = await fetch(
    `${getApiUrl()}/admin/orders/${encodeURIComponent(orderId)}/shipping-label/generate`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ force }),
    },
  );

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Label generation failed");
}

export async function viewAdminInvoice(orderId: string): Promise<void> {
  const blob = await fetchAdminOrderPdf(orderId, "invoice");
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
}

export async function downloadAdminInvoice(orderId: string): Promise<void> {
  const blob = await fetchAdminOrderPdf(orderId, "invoice", { download: true });
  openPdfBlob(blob, `invoice-${orderId}.pdf`);
}

export async function printAdminInvoice(orderId: string): Promise<void> {
  const blob = await fetchAdminOrderPdf(orderId, "invoice");
  printPdfBlob(blob);
}

export async function viewAdminShippingLabel(orderId: string): Promise<void> {
  const blob = await fetchAdminOrderPdf(orderId, "shipping-label");
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank");
}

export async function downloadAdminShippingLabel(orderId: string): Promise<void> {
  const blob = await fetchAdminOrderPdf(orderId, "shipping-label", { download: true });
  openPdfBlob(blob, `label-${orderId}.pdf`);
}

export async function printAdminShippingLabel(orderId: string): Promise<void> {
  const blob = await fetchAdminOrderPdf(orderId, "shipping-label");
  printPdfBlob(blob);
}

export async function downloadBulkShippingLabels(orderIds: string[]): Promise<void> {
  const token = getAdminToken();
  if (!token) throw new Error("Admin session expired");

  const res = await fetch(`${getApiUrl()}/admin/orders/bulk/shipping-labels`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ orderIds }),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Bulk label download failed");
  }

  const blob = await res.blob();
  openPdfBlob(blob, `shipping-labels-${Date.now()}.pdf`);
}

export async function printBulkShippingLabels(orderIds: string[]): Promise<void> {
  const blob = await (async () => {
    const token = getAdminToken();
    if (!token) throw new Error("Admin session expired");
    const res = await fetch(`${getApiUrl()}/admin/orders/bulk/shipping-labels`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ orderIds }),
    });
    if (!res.ok) throw new Error("Bulk print failed");
    return res.blob();
  })();
  printPdfBlob(blob);
}

export async function fetchPublicOrderTrack(orderId: string) {
  const res = await fetch(`${getApiUrl()}/orders/public/track/${encodeURIComponent(orderId)}`);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Order not found");
  return data.data as {
    orderId: string;
    status: string;
    items: Array<{ name: string; quantity: number; price: number }>;
    timeline: Array<{ status: string; atISO: string; note?: string }>;
    deliveryDate: string | null;
    totalAmount: number;
    shippingAddress: { city: string; state: string; pincode: string };
  };
}
