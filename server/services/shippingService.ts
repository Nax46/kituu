/**
 * Shipping abstraction — ready for Shiprocket / Delhivery integration later.
 * Currently generates tracking metadata locally when an order ships.
 */

export type CourierPartner = 'Delhivery' | 'Shiprocket' | 'Manual';

export interface ShippingEstimate {
  courierPartner: CourierPartner;
  trackingId: string;
  estimatedDelivery: Date;
}

const COURIER_PREFIX: Record<CourierPartner, string> = {
  Delhivery: 'DLVY',
  Shiprocket: 'SR',
  Manual: 'OC',
};

export function generateTrackingId(partner: CourierPartner = 'Delhivery'): string {
  const prefix = COURIER_PREFIX[partner];
  const rand = Math.floor(100000000 + Math.random() * 900000000);
  return `${prefix}-${rand}`;
}

export function estimateDeliveryDate(fromDate: Date = new Date(), businessDays = 5): Date {
  const result = new Date(fromDate);
  let added = 0;
  while (added < businessDays) {
    result.setDate(result.getDate() + 1);
    const day = result.getDay();
    if (day !== 0 && day !== 6) added += 1;
  }
  return result;
}

export function createShippingAssignment(
  partner: CourierPartner = 'Delhivery',
  businessDays = 5
): ShippingEstimate {
  return {
    courierPartner: partner,
    trackingId: generateTrackingId(partner),
    estimatedDelivery: estimateDeliveryDate(new Date(), businessDays),
  };
}

/** Future: plug Shiprocket / Delhivery API clients here */
export async function assignCourierForOrder(_orderId: string): Promise<ShippingEstimate> {
  return createShippingAssignment('Delhivery', 5);
}
