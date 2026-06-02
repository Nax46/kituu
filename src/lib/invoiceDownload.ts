import type { CustomerOrder } from "@/types/order";
import { downloadCustomerInvoice } from "@/lib/orderDocuments";

/** Delegates to server-generated PDF; only works for delivered orders. */
export function downloadOrderInvoice(order: CustomerOrder) {
  const orderRef = order.orderId || order.orderNumber || order._id;
  if (order.status !== "delivered") {
    console.warn("Invoice download is only available for delivered orders");
    return;
  }
  void downloadCustomerInvoice(orderRef);
}
