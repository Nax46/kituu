import { getApiUrl } from "@/lib/api";

export interface PincodeLookup {
  pincode: string;
  state: string;
  district: string;
  city: string;
  deliveryAvailable: boolean;
  offices?: Array<{ name: string; branchType: string }>;
}

export interface LocationSuggestion {
  label: string;
  pincode: string;
  city: string;
  state: string;
  district: string;
  deliveryAvailable: boolean;
}

export async function lookupPincode(pincode: string): Promise<PincodeLookup | null> {
  const pin = pincode.replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) return null;

  const res = await fetch(`${getApiUrl()}/location/pincode/${pin}`);
  if (!res.ok) return null;
  const json = await res.json();
  return json.data as PincodeLookup;
}

export async function searchLocations(query: string): Promise<LocationSuggestion[]> {
  const q = query.trim();
  if (q.length < 3) return [];
  const res = await fetch(`${getApiUrl()}/location/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) return [];
  const json = await res.json();
  return (json.data || []) as LocationSuggestion[];
}

export async function validateDelivery(pincode: string): Promise<{
  valid: boolean;
  message?: string;
  data?: PincodeLookup;
}> {
  const res = await fetch(`${getApiUrl()}/location/validate-delivery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pincode }),
  });
  const json = await res.json();
  if (!res.ok) {
    return { valid: false, message: json.message || "Delivery not available", data: json.data };
  }
  return { valid: true, data: json.data, message: json.message };
}
