import type { SavedAddress } from "@/lib/addressesApi";

export function savedAddressToShipping(addr: SavedAddress) {
  return {
    addressId: addr._id,
    name: addr.name,
    mobile: addr.phone,
    phone: addr.phone,
    address: addr.addressLine1,
    addressLine1: addr.addressLine1,
    addressLine2: addr.addressLine2 || "",
    city: addr.city,
    state: addr.state,
    pincode: addr.pincode,
    landmark: addr.landmark || "",
  };
}

export interface AddressFormData {
  label: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  landmark: string;
}

export const emptyAddressForm: AddressFormData = {
  label: "Home",
  name: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  landmark: "",
};

export function validateAddressForm(form: AddressFormData): string | null {
  if (!form.name.trim()) return "Full name is required";
  if (!/^\d{10}$/.test(form.phone.replace(/\D/g, "").slice(-10))) {
    return "Enter a valid 10-digit phone number";
  }
  if (!form.addressLine1.trim()) return "Address line is required";
  if (!form.city.trim()) return "City is required";
  if (!form.state.trim()) return "State is required";
  if (!/^\d{6}$/.test(form.pincode.replace(/\D/g, ""))) return "Enter a valid 6-digit pincode";
  return null;
}

export function formatAddressLine(addr: SavedAddress | AddressFormData): string {
  const parts = [
    "addressLine1" in addr ? addr.addressLine1 : "",
    addr.city,
    addr.state,
    addr.pincode,
  ].filter(Boolean);
  return parts.join(", ");
}
