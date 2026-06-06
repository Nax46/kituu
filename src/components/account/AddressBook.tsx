import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, MapPin, Plus, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  createAddress,
  deleteAddress,
  fetchAddresses,
  updateAddress,
  type SavedAddress,
} from "@/lib/addressesApi";
import { Input } from "@/components/ui/input";
import { usePincodeDelivery } from "@/hooks/usePincodeDelivery";
import { cn } from "@/lib/utils";

const emptyForm = {
  label: "Home",
  name: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  landmark: "",
  isDefault: false,
};

export default function AddressBook() {
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const {
    pincodeLoading,
    deliveryStatus,
    deliveryMessage,
    handlePincodeChange,
    ensureDeliverable,
    canSave,
    resetDelivery,
  } = usePincodeDelivery();

  const load = () => {
    setLoading(true);
    fetchAddresses()
      .then(setAddresses)
      .catch(() => toast.error("Failed to load addresses"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const deliverable = await ensureDeliverable(form.pincode);
    if (!deliverable) {
      toast.error("Currently we do not deliver to this location.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateAddress(editingId, form);
        toast.success("Address updated");
      } else {
        await createAddress(form);
        toast.success("Address added");
      }
      setForm(emptyForm);
      setEditingId(null);
      resetDelivery();
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not save address");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (addr: SavedAddress) => {
    setEditingId(addr._id);
    resetDelivery();
    setForm({
      label: addr.label,
      name: addr.name,
      phone: addr.phone,
      addressLine1: addr.addressLine1,
      addressLine2: addr.addressLine2 || "",
      city: addr.city,
      state: addr.state,
      pincode: addr.pincode,
      landmark: addr.landmark || "",
      isDefault: addr.isDefault,
    });
    if (addr.pincode?.length === 6) {
      void handlePincodeChange(addr.pincode);
    }
  };

  const onDelete = async (id: string) => {
    try {
      await deleteAddress(id);
      toast.success("Address deleted");
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
        resetDelivery();
      }
      load();
    } catch {
      toast.error("Could not delete address");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        {addresses.length === 0 ? (
          <p className="text-sm text-muted-foreground font-body">No saved addresses yet.</p>
        ) : (
          addresses.map((addr) => (
            <div
              key={addr._id}
              className="rounded-xl border border-border/50 p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
            >
              <div>
                <p className="font-body font-semibold text-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary/60" />
                  {addr.label}
                  {addr.isDefault && (
                    <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      Default
                    </span>
                  )}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{addr.name} · {addr.phone}</p>
                <p className="text-sm text-muted-foreground">
                  {addr.addressLine1}, {addr.city}, {addr.state} {addr.pincode}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(addr)}
                  className="text-xs font-body font-semibold text-primary hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(addr._id)}
                  className="text-xs font-body text-rose-600 inline-flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={onSubmit} className="rounded-xl border border-border/50 p-4 space-y-3">
        <p className="font-body font-semibold text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> {editingId ? "Edit address" : "Add new address"}
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <Input placeholder="Label (Home, Office)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
          <Input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <div className="relative">
            <Input
              placeholder="Pincode"
              value={form.pincode}
              onChange={(e) => {
                const pin = e.target.value.replace(/\D/g, "").slice(0, 6);
                setForm((f) => ({ ...f, pincode: pin }));
                void handlePincodeChange(pin, (lookup) => {
                  setForm((f) => ({ ...f, city: lookup.city, state: lookup.state }));
                });
              }}
              required
            />
            {pincodeLoading ? (
              <Loader2 className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted-foreground" />
            ) : null}
          </div>
          <Input className="sm:col-span-2" placeholder="Address line 1" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} required />
          <Input className="sm:col-span-2" placeholder="Address line 2 (optional)" value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} />
          <Input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          <Input
            placeholder="State"
            value={form.state}
            onChange={(e) => setForm({ ...form, state: e.target.value })}
            required
            readOnly={deliveryStatus === "available"}
            className={deliveryStatus === "available" ? "bg-muted/40" : undefined}
          />
        </div>
        {deliveryMessage ? (
          <p
            className={cn(
              "flex items-center gap-1.5 text-xs font-body font-medium",
              deliveryStatus === "available" ? "text-emerald-700" : "text-red-600",
            )}
          >
            {deliveryStatus === "available" ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <XCircle className="w-3.5 h-3.5" />
            )}
            {deliveryMessage}
          </p>
        ) : null}
        <label className="flex items-center gap-2 text-sm font-body">
          <input
            type="checkbox"
            checked={form.isDefault}
            onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
          />
          Set as default delivery address
        </label>
        <button
          type="submit"
          disabled={saving || !canSave}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-body font-semibold disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update address" : "Add address"}
        </button>
      </form>
    </div>
  );
}
