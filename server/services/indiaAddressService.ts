import { getOrCreateSettings } from '../models/Settings';

export interface PincodeLookupResult {
  pincode: string;
  state: string;
  district: string;
  city: string;
  deliveryAvailable: boolean;
  offices?: Array<{ name: string; branchType: string }>;
}

const PINCODE_API = 'https://api.postalpincode.in/pincode';
const FETCH_TIMEOUT_MS = 8000;

const memoryCache = new Map<string, { data: PincodeLookupResult; at: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 24;

async function fetchPincodeApi(pin: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${PINCODE_API}/${pin}`, { signal: controller.signal });
    if (!res.ok) return null;
    return (await res.json()) as Array<{
      Status: string;
      Message?: string;
      PostOffice?: Array<{
        Name: string;
        District: string;
        State: string;
        BranchType: string;
      }>;
    }>;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function lookupPincode(pincode: string): Promise<PincodeLookupResult | null> {
  const pin = String(pincode).replace(/\D/g, '').slice(0, 6);
  if (pin.length !== 6) return null;

  const cached = memoryCache.get(pin);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.data;
  }

  const json = await fetchPincodeApi(pin);

  let block = json?.[0];
  if (!json || !block || block.Status !== 'Success' || !block.PostOffice?.length) {
    // API failed or returned error - gracefully fallback instead of blocking
    const settings = await getOrCreateSettings();
    const blocked = new Set(
      (settings as { blockedPincodes?: string[] }).blockedPincodes?.map((p) =>
        String(p).replace(/\D/g, '').slice(0, 6),
      ) || [],
    );
    if (blocked.has(pin)) return null;

    const fallbackResult: PincodeLookupResult = {
      pincode: pin,
      state: '',
      district: '',
      city: '',
      deliveryAvailable: true,
      offices: [],
    };
    memoryCache.set(pin, { data: fallbackResult, at: Date.now() });
    return fallbackResult;
  }

  const first = block.PostOffice[0];
  const settings = await getOrCreateSettings();
  const blocked = new Set(
    (settings as { blockedPincodes?: string[] }).blockedPincodes?.map((p) =>
      String(p).replace(/\D/g, '').slice(0, 6),
    ) || [],
  );
  const serviceableStates = (settings as { serviceableStates?: string[] }).serviceableStates;
  const state = first.State || '';
  const district = first.District || '';
  const city = first.Name || district;

  let deliveryAvailable = !blocked.has(pin);
  if (deliveryAvailable && serviceableStates?.length) {
    deliveryAvailable = serviceableStates.some(
      (s) => s.toLowerCase() === state.toLowerCase(),
    );
  }

  const result: PincodeLookupResult = {
    pincode: pin,
    state,
    district,
    city,
    deliveryAvailable,
    offices: block.PostOffice.slice(0, 8).map((o) => ({
      name: o.Name,
      branchType: o.BranchType,
    })),
  };

  memoryCache.set(pin, { data: result, at: Date.now() });
  return result;
}

export async function searchLocations(query: string, limit = 8) {
  const q = query.trim();
  if (q.length < 3) return [];

  const pinMatch = q.replace(/\D/g, '');
  if (/^\d{6}$/.test(pinMatch)) {
    const lookup = await lookupPincode(pinMatch);
    if (lookup) {
      return [
        {
          label: `${lookup.city}, ${lookup.district}, ${lookup.state} — ${lookup.pincode}`,
          pincode: lookup.pincode,
          city: lookup.city,
          state: lookup.state,
          district: lookup.district,
          deliveryAvailable: lookup.deliveryAvailable,
        },
      ];
    }
  }

  return [];
}

export async function validateAddressForDelivery(params: {
  pincode: string;
  state?: string;
  city?: string;
}) {
  const lookup = await lookupPincode(params.pincode);
  if (!lookup) {
    return { valid: false, message: 'Invalid pincode. Please enter a valid 6-digit Indian pincode.' };
  }

  if (params.state?.trim() && lookup.state?.trim()) {
    const entered = params.state.trim().toLowerCase();
    const resolved = lookup.state.trim().toLowerCase();
    if (resolved !== 'unknown' && entered !== resolved) {
      return {
        valid: false,
        message: 'State does not match the pincode. Please verify your address.',
        lookup,
      };
    }
  }

  if (!lookup.deliveryAvailable) {
    return {
      valid: false,
      message: 'Currently we do not deliver to this location.',
      lookup,
    };
  }
  return { valid: true, lookup };
}
