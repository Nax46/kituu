import UserOrder, { type OrderStatus } from '../models/Order';
import User from '../models/User';
import Address from '../models/Address';
import mongoose from 'mongoose';
import { createUserNotification } from './notificationService';
import { calculateOrderTotals, generateOrderId, initialTimeline } from '../utils/orderHelpers';

export async function resolveShippingAddress(userId: string, shippingAddress?: any) {
  if (shippingAddress?.addressId && mongoose.Types.ObjectId.isValid(shippingAddress.addressId)) {
    const byId = await Address.findOne({ _id: shippingAddress.addressId, userId });
    if (byId) {
      return {
        name: byId.name,
        mobile: byId.phone,
        address: byId.addressLine1,
        city: byId.city,
        state: byId.state,
        pincode: byId.pincode,
        landmark: byId.landmark || '',
      };
    }
  }

  if (shippingAddress?.address?.trim() && shippingAddress?.pincode?.trim()) {
    return {
      name: shippingAddress.name?.trim() || '',
      mobile: shippingAddress.mobile?.trim() || shippingAddress.phone?.trim() || '',
      address: shippingAddress.address?.trim() || shippingAddress.addressLine1?.trim() || '',
      city: shippingAddress.city?.trim() || '',
      state: shippingAddress.state?.trim() || '',
      pincode: String(shippingAddress.pincode).replace(/\D/g, '').slice(0, 6),
      landmark: shippingAddress.landmark?.trim() || '',
    };
  }

  const defaultAddress = await Address.findOne({ userId, isDefault: true });
  if (defaultAddress) {
    return {
      name: defaultAddress.name,
      mobile: defaultAddress.phone,
      address: defaultAddress.addressLine1,
      city: defaultAddress.city,
      state: defaultAddress.state,
      pincode: defaultAddress.pincode,
      landmark: defaultAddress.landmark || '',
    };
  }

  const user = await User.findById(userId);
  if (!user) return null;

  const profile = user.profile || {};
  return {
    name: user.name,
    mobile: user.mobileNumber,
    address: profile.address || '',
    city: profile.city || '',
    state: (profile as { state?: string }).state || '',
    pincode: profile.pincode || '',
    landmark: profile.landmark || '',
  };
}

export async function createCustomerOrder(params: {
  userId: string;
  items: Array<{ productId: number; name: string; price: number; quantity: number; image?: string }>;
  paymentMethod: 'cod' | 'online';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  shippingAddress?: any;
}) {
  const { items, paymentMethod, razorpayOrderId, razorpayPaymentId, shippingAddress, userId } = params;

  if (!Array.isArray(items) || items.length === 0) {
    throw new Error('Cart is empty');
  }
  if (!['cod', 'online'].includes(paymentMethod)) {
    throw new Error('Invalid payment method');
  }

  for (const item of items) {
    if (!item.productId || !item.name || item.price == null || !item.quantity) {
      throw new Error('Invalid cart item payload');
    }
    if (item.quantity < 1 || item.price < 0) {
      throw new Error('Invalid quantity or price');
    }
  }

  const address = await resolveShippingAddress(userId, shippingAddress);
  if (!address || !address.address?.trim() || !address.pincode?.trim()) {
    throw new Error('Please add a delivery address before placing an order');
  }

  const pin = String(address.pincode).replace(/\D/g, '').slice(0, 6);
  if (pin.length !== 6) {
    throw new Error('Please add a valid 6-digit delivery pincode');
  }

  const mobileDigits = String(address.mobile || '').replace(/\D/g, '').slice(-10);
  if (mobileDigits.length !== 10) {
    throw new Error('Please add a valid 10-digit mobile number to your delivery address');
  }
  address.mobile = mobileDigits;

  const { validateAddressForDelivery } = await import('./indiaAddressService');
  const deliveryCheck = await validateAddressForDelivery({
    pincode: pin,
    state: address.state,
    city: address.city,
  });
  if (!deliveryCheck.valid) {
    throw new Error(deliveryCheck.message || 'Currently we do not deliver to this location.');
  }

  const { reserveAndDecrementStock } = await import('./inventoryService');
  const { seedProductsIfEmpty } = await import('./productSeedService');
  await seedProductsIfEmpty();

  await reserveAndDecrementStock(
    items.map((item) => ({ productId: item.productId, quantity: item.quantity, name: item.name })),
  );

  const { subtotal, deliveryCharge, totalAmount } = await calculateOrderTotals(items);
  const { getOrCreateSettings } = await import('../models/Settings');
  const settings = await getOrCreateSettings();
  const gstPercent = Number(settings.gstPercent) || 0;
  const taxAmount = Math.round((subtotal * gstPercent) / 100);
  const isPaid = paymentMethod === 'online' && Boolean(razorpayPaymentId);
  const orderId = generateOrderId();

  const status: OrderStatus =
    paymentMethod === 'cod' ? 'pending' : isPaid ? 'processing' : 'pending';

  const order = await UserOrder.create({
    userId,
    orderId,
    orderNumber: orderId,
    items,
    subtotal,
    deliveryCharge,
    taxAmount,
    totalAmount,
    status,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : isPaid ? 'paid' : 'pending',
    razorpayOrderId,
    razorpayPaymentId,
    shippingAddress: {
      ...address,
      name: address.name?.trim() || 'Customer',
    },
    timeline: initialTimeline(status, 'Order placed successfully'),
    estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
  });

  try {
    await createUserNotification({
      userId,
      title: 'Order placed',
      message: `Your order ${orderId} has been placed successfully.`,
      type: 'order',
      href: `/account?tab=orders&orderId=${orderId}`,
    });
  } catch (notifErr) {
    console.error('[orders/create] user notification failed (order saved):', notifErr);
  }

  try {
    const { generateShippingLabelForOrder } = await import('./orderDocumentService');
    await generateShippingLabelForOrder(order);
  } catch (labelErr) {
    console.error('Shipping label generation failed:', labelErr);
  }

  const { notifyAdmin } = await import('./adminNotificationService');
  await notifyAdmin({
    title: 'New order received',
    message: `Order ${orderId} — ₹${totalAmount.toLocaleString('en-IN')}`,
    type: 'new_order',
    href: `/admin/orders/${orderId}`,
    meta: { orderId },
  });

  return order;
}
