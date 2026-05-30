import { authFetch } from "@/lib/api";

export interface SavedAddress {
  _id: string;
  label: string;
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
  isDefault: boolean;
}

export async function fetchAddresses() {
  const res = await authFetch("/address");
  return (res.data as SavedAddress[]) || [];
}

export async function createAddress(payload: Partial<SavedAddress>) {
  const res = await authFetch("/address", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return res.data as SavedAddress;
}

export async function updateAddress(id: string, payload: Partial<SavedAddress>) {
  const res = await authFetch(`/address/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  return res.data as SavedAddress;
}

export async function deleteAddress(id: string) {
  await authFetch(`/address/${id}`, { method: "DELETE" });
}
