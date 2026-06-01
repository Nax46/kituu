import { getApiUrl } from "@/lib/api";

export interface StoreSettings {
  storeName: string;
  contactNumber: string;
  email: string;
  storeAddress: string;
  shippingCharges: number;
  freeShippingThreshold: number;
  gstPercent: number;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
}

let cached: StoreSettings | null = null;

export async function fetchStoreSettings(): Promise<StoreSettings | null> {
  if (cached) return cached;
  try {
    const res = await fetch(`${getApiUrl()}/settings`);
    const json = await res.json();
    if (json?.success && json.data) {
      cached = json.data as StoreSettings;
      return cached;
    }
  } catch {
    return null;
  }
  return null;
}
