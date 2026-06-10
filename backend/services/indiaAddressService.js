const PINCODE_API = "https://api.postalpincode.in/pincode";
const FETCH_TIMEOUT_MS = 8000;

const memoryCache = new Map();
const CACHE_TTL_MS = 1000 * 60 * 60 * 24;

async function fetchPincodeApi(pin) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${PINCODE_API}/${pin}`, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupPincode(pincode) {
  const pin = String(pincode).replace(/\D/g, "").slice(0, 6);
  if (pin.length !== 6) return null;

  const cached = memoryCache.get(pin);
  if (cached && Date.now() - cached.at < CACHE_TTL_MS) {
    return cached.data;
  }

  const json = await fetchPincodeApi(pin);
  if (!json) return null;

  const block = json?.[0];
  if (!block || block.Status !== "Success" || !block.PostOffice?.length) {
    return null;
  }

  const first = block.PostOffice[0];
  const state = first.State || "";
  const district = first.District || "";
  const city = first.Name || district;

  const result = {
    pincode: pin,
    state,
    district,
    city,
    deliveryAvailable: true,
    offices: block.PostOffice.slice(0, 8).map((o) => ({
      name: o.Name,
      branchType: o.BranchType,
    })),
  };

  memoryCache.set(pin, { data: result, at: Date.now() });
  return result;
}

async function searchLocations(query, limit = 8) {
  const q = query.trim();
  if (q.length < 3) return [];

  const pinMatch = q.replace(/\D/g, "");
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

async function validateAddressForDelivery(params) {
  const lookup = await lookupPincode(params.pincode);
  if (!lookup) {
    return {
      valid: false,
      message: "Invalid pincode. Please enter a valid 6-digit Indian pincode.",
    };
  }

  if (params.state?.trim()) {
    const entered = params.state.trim().toLowerCase();
    const resolved = lookup.state.trim().toLowerCase();
    if (entered !== resolved) {
      return {
        valid: false,
        message: "State does not match the pincode. Please verify your address.",
        lookup,
      };
    }
  }

  if (!lookup.deliveryAvailable) {
    return {
      valid: false,
      message: "Currently we do not deliver to this location.",
      lookup,
    };
  }

  return { valid: true, lookup };
}

module.exports = {
  lookupPincode,
  searchLocations,
  validateAddressForDelivery,
};
