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

const LOG_PREFIX = "[checkout/location]";

async function parseJsonResponse<T>(res: Response, label: string): Promise<T | null> {
  const url = res.url;
  const text = await res.text();
  if (!text) {
    console.warn(`${LOG_PREFIX} ${label}: empty response`, { url, status: res.status });
    return null;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    const snippet = text.replace(/<[^>]+>/g, "").trim().slice(0, 120);
    console.error(`${LOG_PREFIX} ${label}: non-JSON response`, {
      url,
      status: res.status,
      snippet,
    });
    return null;
  }
}

export async function lookupPincode(pincode: string): Promise<PincodeLookup | null> {
  const pin = pincode.replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) return null;

  const url = `${getApiUrl()}/location/pincode/${pin}`;
  console.log(`${LOG_PREFIX} pincode lookup →`, url);
  const res = await fetch(url);
  console.log(`${LOG_PREFIX} pincode lookup ←`, res.status, url);
  if (!res.ok) return null;

  const json = await parseJsonResponse<{ data?: PincodeLookup }>(res, "pincode");
  return json?.data ?? null;
}

export async function searchLocations(query: string): Promise<LocationSuggestion[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  const url = `${getApiUrl()}/location/search?q=${encodeURIComponent(q)}`;
  console.log(`${LOG_PREFIX} location search →`, url);
  const res = await fetch(url);
  console.log(`${LOG_PREFIX} location search ←`, res.status, url);
  if (!res.ok) return [];

  const json = await parseJsonResponse<{ data?: LocationSuggestion[] }>(res, "search");
  return json?.data ?? [];
}

export async function validateDelivery(pincode: string): Promise<{
  valid: boolean;
  message?: string;
  data?: PincodeLookup;
}> {
  const url = `${getApiUrl()}/location/validate-delivery`;
  console.log(`${LOG_PREFIX} validate-delivery →`, url, { pincode });
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ pincode }),
  });
  console.log(`${LOG_PREFIX} validate-delivery ←`, res.status, url);

  const json = await parseJsonResponse<{
    message?: string;
    data?: PincodeLookup;
  }>(res, "validate-delivery");

  if (!json) {
    return {
      valid: false,
      message: `Delivery check failed (${res.status}). Please try again.`,
    };
  }

  if (!res.ok) {
    return { valid: false, message: json.message || "Delivery not available", data: json.data };
  }
  return { valid: true, data: json.data, message: json.message };
}
