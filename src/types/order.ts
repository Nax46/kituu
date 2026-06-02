export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface OrderTimelineEvent {
  status: string;
  atISO: string;
  note?: string;
}

export interface ShippingAddress {
  name: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface CustomerOrder {
  _id: string;
  orderId: string;
  orderNumber: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: "cod" | "online";
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  trackingId?: string;
  courierPartner?: string;
  estimatedDelivery?: string;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
  cancelledAt?: string;
  cancelledBy?: "customer" | "admin";
  cancellationReason?: string;
  refundStatus?: "none" | "pending" | "processed";
  subtotal?: number;
  deliveryCharge?: number;
  taxAmount?: number;
  invoiceNumber?: string;
  invoiceUrl?: string;
  shippingLabelUrl?: string;
  qrCodeData?: string;
  barcodeData?: string;
  packageWeight?: string;
  packageDimensions?: string;
  documentsGeneratedAt?: string;
}

export interface OrderTrackingData {
  orderId: string;
  status: OrderStatus;
  trackingId?: string;
  courierPartner?: string;
  estimatedDelivery?: string;
  timeline: OrderTimelineEvent[];
  shippingAddress: ShippingAddress;
}
