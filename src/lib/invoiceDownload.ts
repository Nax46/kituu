import type { CustomerOrder } from "@/types/order";

export function downloadOrderInvoice(order: CustomerOrder) {
  const orderRef = order.orderId || order.orderNumber || order._id;
  const placed = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const items = (order.items || [])
    .map(
      (item) =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #eee">${item.name}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">₹${item.price.toLocaleString("en-IN")}</td>
          <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">₹${(item.price * item.quantity).toLocaleString("en-IN")}</td>
        </tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Invoice ${orderRef}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #4A2511; padding: 32px; max-width: 800px; margin: 0 auto; }
    h1 { color: #8b1a1a; margin-bottom: 4px; }
    .meta { color: #666; font-size: 14px; margin-bottom: 24px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th { text-align: left; padding: 8px; border-bottom: 2px solid #8b1a1a; font-size: 13px; }
    .total { font-size: 18px; font-weight: bold; color: #8b1a1a; text-align: right; margin-top: 16px; }
    .address { background: #FDF9F6; padding: 12px; border-radius: 8px; font-size: 14px; }
  </style>
</head>
<body>
  <h1>OnCanvas Invoice</h1>
  <div class="meta">
    <div><strong>Order ID:</strong> ${orderRef}</div>
    <div><strong>Date:</strong> ${placed}</div>
    <div><strong>Payment:</strong> ${order.paymentMethod === "cod" ? "Cash on Delivery" : "Online"} — ${order.paymentStatus}</div>
    <div><strong>Status:</strong> ${order.status}</div>
  </div>
  <div class="address">
    <strong>Deliver to</strong><br/>
    ${order.shippingAddress?.name || ""}<br/>
    ${order.shippingAddress?.address || ""}<br/>
    ${order.shippingAddress?.city || ""}, ${order.shippingAddress?.state || ""} ${order.shippingAddress?.pincode || ""}
  </div>
  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th style="text-align:center">Qty</th>
        <th style="text-align:right">Price</th>
        <th style="text-align:right">Total</th>
      </tr>
    </thead>
    <tbody>${items}</tbody>
  </table>
  <div class="total">Grand Total: ₹${(order.totalAmount ?? 0).toLocaleString("en-IN")}</div>
  <script>window.onload = () => { window.print(); };</script>
</body>
</html>`;

  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
}
