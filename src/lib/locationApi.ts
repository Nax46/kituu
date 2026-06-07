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

// Call postal API directly from browser — no backend needed
async function fetchFromPostalApi(pin: string): Promise<PincodeLookup | null> {
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    if (!res.ok) return null;
    const data = await res.json();
    const block = data?.[0];
    if (!block || block.Status !== "Success" || !block.PostOffice?.length) return null;
    const office = block.PostOffice[0];
    return {
      pincode: pin,
      state: office.State || "",
      district: office.District || "",
      city: office.Block || office.Region || office.District || "",
      deliveryAvailable: true,
      offices: block.PostOffice.map((o: { Name: string; BranchType: string }) => ({
        name: o.Name,
        branchType: o.BranchType,
      })),
    };
  } catch {
    return null;
  }
}

export async function lookupPincode(pincode: string): Promise<PincodeLookup | null> {
  const pin = pincode.replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) return null;

  // Try direct postal API first (works without backend deployment)
  const direct = await fetchFromPostalApi(pin);
  if (direct) return direct;

  // Fallback to backend if direct API fails
  try {
    const res = await fetch(`${getApiUrl()}/location/pincode/${pin}`);
    if (!res.ok) return null;
    const json = await res.json();
    return json.data as PincodeLookup;
  } catch {
    return null;
  }
}

export async function searchLocations(query: string): Promise<LocationSuggestion[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  // Try backend search
  try {
    const res = await fetch(`${getApiUrl()}/location/search?q=${encodeURIComponent(q)}`);
    if (res.ok) {
      const json = await res.json();
      return (json.data || []) as LocationSuggestion[];
    }
  } catch {
    // ignore
  }
  return [];
}

export async function validateDelivery(pincode: string): Promise<{
  valid: boolean;
  message?: string;
  data?: PincodeLookup;
}> {
  const pin = pincode.replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) return { valid: false, message: "Invalid pincode" };

  // Try direct postal API first — always returns valid for a real 6-digit Indian pincode
  const direct = await fetchFromPostalApi(pin);
  if (direct) {
    return { valid: true, data: direct, message: "Delivery available" };
  }

  // Fallback: if postal API fails, try backend
  try {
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
  } catch {
    // If both fail, allow the pincode (don't block the customer)
    return { valid: true, message: "Delivery available" };
  }
}

