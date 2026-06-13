import mongoose, { Schema, Document } from 'mongoose';
import { defineModel } from '../lib/defineModel';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'packed'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  | 'refunded';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface IOrderItem {
  productId: number;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface IOrderTimelineEvent {
  status: string;
  atISO: Date;
  note?: string;
}

export interface IUserOrder extends Document {
  userId: mongoose.Types.ObjectId;
  orderId: string;
  orderNumber: string;
  items: IOrderItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'cod' | 'online';
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shippingAddress: {
    name: string;
    mobile: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    landmark?: string;
  };
  trackingId?: string;
  courierPartner?: string;
  estimatedDelivery?: Date;
  timeline: IOrderTimelineEvent[];
  cancelledAt?: Date;
  cancelledBy?: 'customer' | 'admin';
  cancellationReason?: string;
  refundStatus?: 'none' | 'pending' | 'processed';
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
  documentsGeneratedAt?: Date;
  generatedAt?: Date;
  deletedAt?: Date | null;
  deletedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema(
  {
    productId: { type: Number, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
  },
  { _id: false }
);

const ShippingAddressSchema = new Schema(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, default: '' },
    pincode: { type: String, required: true },
    landmark: { type: String, default: '' },
  },
  { _id: false }
);

const TimelineSchema = new Schema(
  {
    status: { type: String, required: true },
    atISO: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const UserOrderSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    orderId: { type: String, required: true, unique: true, index: true },
    orderNumber: { type: String, required: true, unique: true },
    items: { type: [OrderItemSchema], required: true },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'processing',
        'packed',
        'shipped',
        'out_for_delivery',
        'delivered',
        'cancelled',
        'refunded',
      ],
      default: 'pending',
    },
    paymentMethod: { type: String, enum: ['cod', 'online'], required: true },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    shippingAddress: { type: ShippingAddressSchema, required: true },
    trackingId: { type: String, default: '' },
    courierPartner: { type: String, default: '' },
    estimatedDelivery: { type: Date },
    timeline: { type: [TimelineSchema], default: [] },
    cancelledAt: { type: Date },
    cancelledBy: { type: String, enum: ['customer', 'admin'] },
    cancellationReason: { type: String, default: '' },
    refundStatus: {
      type: String,
      enum: ['none', 'pending', 'processed'],
      default: 'none',
    },
    subtotal: { type: Number, min: 0 },
    deliveryCharge: { type: Number, min: 0, default: 0 },
    taxAmount: { type: Number, min: 0, default: 0 },
    invoiceNumber: { type: String, unique: true, sparse: true, index: true },
    invoiceUrl: { type: String, default: '' },
    shippingLabelUrl: { type: String, default: '' },
    qrCodeData: { type: String, default: '' },
    barcodeData: { type: String, default: '' },
    packageWeight: { type: String, default: '' },
    packageDimensions: { type: String, default: '' },
    documentsGeneratedAt: { type: Date },
    generatedAt: { type: Date },
    deletedAt: { type: Date, default: null, index: true },
    deletedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

UserOrderSchema.index({ userId: 1, createdAt: -1 });

UserOrderSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    if (!ret.orderId && ret.orderNumber) ret.orderId = ret.orderNumber;
    return ret;
  },
});

const UserOrder = defineModel<IUserOrder>('UserOrder', UserOrderSchema);

export default UserOrder;
