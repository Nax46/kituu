import { useEffect, useRef, useState } from "react";
import { Building2, CheckCircle2, Home, Loader2, MapPin, Plus, Tag, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  createAddress,
  fetchAddresses,
  type SavedAddress,
} from "@/lib/addressesApi";
import {
  emptyAddressForm,
  formatAddressLine,
  validateAddressForm,
  type AddressFormData,
} from "@/lib/addressHelpers";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { searchLocations, type LocationSuggestion } from "@/lib/locationApi";
import { usePincodeDelivery } from "@/hooks/usePincodeDelivery";

const LABEL_OPTIONS = [
  { id: "Home", icon: Home },
  { id: "Office", icon: Building2 },
  { id: "Other", icon: Tag },
] as const;

interface CheckoutAddressStepProps {
  onAddressConfirmed: (address: SavedAddress) => void;
  onBack: () => void;
}

export default function CheckoutAddressStep({ onAddressConfirmed, onBack }: CheckoutAddressStepProps) {
  const { user } = useAuth();
  const [addresses, setAddresses] = useState<SavedAddress[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [continuing, setContinuing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState<AddressFormData>(() => ({
    ...emptyAddressForm,
    name: user?.name || "",
    phone: user?.mobileNumber || "",
  }));
  const [suggestions, setSuggestions] = useState<LocationSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const {
    pincodeLoading,
    deliveryStatus,
    deliveryMessage,
    handlePincodeChange,
    ensureDeliverable,
    validatePincodeForCheckout,
    canSave,
  } = usePincodeDelivery();

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const list = await fetchAddresses();
      setAddresses(list);
      if (list.length === 0) {
        setShowAddForm(true);
        setSelectedId(null);
      } else {
        const defaultAddr = list.find((a) => a.isDefault) || list[0];
        setSelectedId(defaultAddr._id);
        setShowAddForm(false);
      }
    } catch {
      toast.error("Failed to load saved addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAddresses();
  }, []);

  const onPincodeInput = (raw: string) => {
    void handlePincodeChange(raw, (lookup) => {
      setForm((f) => ({
        ...f,
        city: lookup.city || f.city,
        state: lookup.state || f.state,
      }));
    }).then((pin) => {
      setForm((f) => ({ ...f, pincode: pin }));
    });
  };

  const handleLocationSearch = (value: string) => {
    setForm((f) => ({ ...f, city: value }));
    if (searchTimer.current) clearTimeout(searchTimer.current);
    if (value.trim().length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    searchTimer.current = setTimeout(async () => {
      const results = await searchLocations(value);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
    }, 300);
  };

  const applySuggestion = (s: LocationSuggestion) => {
    setForm((f) => ({
      ...f,
      city: s.city,
      state: s.state,
      pincode: s.pincode,
    }));
    void handlePincodeChange(s.pincode);
    setShowSuggestions(false);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateAddressForm(form);
    if (error) {
      toast.error(error);
      return;
    }

    const deliverable = await ensureDeliverable(form.pincode);
    if (!deliverable) {
      toast.error("Currently we do not deliver to this location.");
      return;
    }

    setSaving(true);
    try {
      const saved = await createAddress({
        label: form.label.trim() || "Home",
        name: form.name.trim(),
        phone: form.phone.replace(/\D/g, "").slice(-10),
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode.replace(/\D/g, "").slice(0, 6),
        landmark: form.landmark.trim(),
        isDefault: addresses.length === 0,
      });

      toast.success("Address saved");
      setAddresses((prev) => {
        const next = [saved, ...prev.filter((a) => a._id !== saved._id)];
        return saved.isDefault ? next.map((a) => ({ ...a, isDefault: a._id === saved._id })) : next;
      });
      setSelectedId(saved._id);
      setShowAddForm(false);
      setForm({ ...emptyAddressForm, name: user?.name || "", phone: user?.mobileNumber || "" });
      onAddressConfirmed(saved);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Could not save address");
    } finally {
      setSaving(false);
    }
  };

  const handleContinue = async () => {
    const addr = addresses.find((a) => a._id === selectedId);
    console.log("[checkout/address] Continue to Payment clicked", {
      selectedId,
      address: addr ? { id: addr._id, pincode: addr.pincode, city: addr.city } : null,
    });
    if (!addr) {
      toast.error("Please select a delivery address");
      return;
    }

    setContinuing(true);
    try {
      const deliverable = await validatePincodeForCheckout(addr.pincode);
      console.log("[checkout/address] delivery validation complete", { deliverable, pincode: addr.pincode });
      if (!deliverable) {
        toast.error("Currently we do not deliver to this location.");
        return;
      }
      console.log("[checkout/address] advancing to payment step");
      onAddressConfirmed(addr);
    } finally {
      setContinuing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-10">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="border-t border-border/50 px-6 py-6 bg-background animate-in slide-in-from-bottom duration-200 flex-1 overflow-y-auto">
      <p className="font-display text-lg font-medium text-foreground mb-1">Delivery Address</p>
      <p className="font-body text-xs text-muted-foreground mb-5">
        {addresses.length === 0 ? "Add your address to continue checkout" : "Select or add a delivery address"}
      </p>

      {addresses.length > 0 && !showAddForm ? (
        <div className="space-y-4">
          <p className="text-xs font-body font-semibold uppercase tracking-wider text-muted-foreground">
            Saved Addresses
          </p>
          <div className="space-y-2">
            {addresses.map((addr) => {
              const Icon = LABEL_OPTIONS.find((l) => l.id === addr.label)?.icon || MapPin;
              const selected = selectedId === addr._id;
              return (
                <button
                  key={addr._id}
                  type="button"
                  onClick={() => {
                    console.log("[checkout/address] address selected", {
                      id: addr._id,
                      pincode: addr.pincode,
                      label: addr.label,
                    });
                    setSelectedId(addr._id);
                  }}
                  className={cn(
                    "w-full text-left p-4 rounded-xl border-2 transition-all",
                    selected
                      ? "border-primary bg-primary/5 shadow-sm"
                      : "border-border/60 hover:border-primary/30 bg-card/40",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                        selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-body text-sm font-semibold text-foreground flex items-center gap-2">
                        {addr.label}
                        {addr.isDefault ? (
                          <span className="text-[10px] uppercase tracking-wider bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                            Default
                          </span>
                        ) : null}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {addr.name} · {addr.phone}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{formatAddressLine(addr)}</p>
                    </div>
                    <div
                      className={cn(
                        "w-5 h-5 rounded-full border-2 shrink-0 mt-0.5",
                        selected ? "border-primary bg-primary" : "border-border",
                      )}
                    >
                      {selected ? <span className="block w-full h-full rounded-full bg-primary scale-50" /> : null}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-primary/30 text-sm font-body font-semibold text-primary hover:bg-primary/5"
          >
            <Plus className="w-4 h-4" /> Add new address
          </button>

          <button
            type="button"
            onClick={() => void handleContinue()}
            disabled={continuing}
            className="w-full bg-primary text-primary-foreground py-3.5 font-body text-sm font-semibold tracking-wider uppercase rounded-xl hover:bg-primary/90 disabled:opacity-60"
          >
            {continuing ? "Verifying delivery..." : "Continue to Payment"}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSaveAddress} className="space-y-4">
          <div className="flex gap-2">
            {LABEL_OPTIONS.map(({ id, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setForm({ ...form, label: id })}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-body font-semibold transition-colors",
                  form.label === id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/30",
                )}
              >
                <Icon className="w-3.5 h-3.5" /> {id}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              placeholder="Full name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="col-span-2"
              required
            />
            <Input
              placeholder="Phone *"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
              className="col-span-2"
              required
            />
            <div className="relative">
              <Input
                placeholder="Pincode *"
                value={form.pincode}
                onChange={(e) => onPincodeInput(e.target.value)}
                required
              />
              {pincodeLoading ? (
                <Loader2 className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-muted-foreground" />
              ) : null}
            </div>
            <div className="relative">
              <Input
                placeholder="City *"
                value={form.city}
                onChange={(e) => handleLocationSearch(e.target.value)}
                onFocus={() => suggestions.length && setShowSuggestions(true)}
                required
                autoComplete="off"
              />
              {showSuggestions ? (
                <ul className="absolute z-20 left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg overflow-hidden">
                  {suggestions.map((s) => (
                    <li key={s.pincode + s.city}>
                      <button
                        type="button"
                        onClick={() => applySuggestion(s)}
                        className="w-full text-left px-3 py-2.5 text-xs hover:bg-muted/60 font-body"
                      >
                        {s.label}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <Input
              placeholder="Address line 1 *"
              value={form.addressLine1}
              onChange={(e) => setForm({ ...form, addressLine1: e.target.value })}
              className="col-span-2"
              required
            />
            <Input
              placeholder="Address line 2 (optional)"
              value={form.addressLine2}
              onChange={(e) => setForm({ ...form, addressLine2: e.target.value })}
              className="col-span-2"
            />
            <Input
              placeholder="State *"
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              required
              readOnly={deliveryStatus === "available" && form.state.trim().length > 0 && form.state !== "Unknown"}
              className={deliveryStatus === "available" && form.state.trim().length > 0 && form.state !== "Unknown" ? "bg-muted/40" : undefined}
            />
            {deliveryMessage ? (
              <p
                className={`col-span-2 flex items-center gap-1.5 text-xs font-body font-medium ${
                  deliveryStatus === "available" ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {deliveryStatus === "available" ? (
                  <CheckCircle2 className="w-3.5 h-3.5" />
                ) : (
                  <XCircle className="w-3.5 h-3.5" />
                )}
                {deliveryMessage}
              </p>
            ) : null}
            <Input
              placeholder="Landmark (optional)"
              value={form.landmark}
              onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={saving || !canSave}
            className="w-full bg-primary text-primary-foreground py-3.5 font-body text-sm font-semibold tracking-wider uppercase rounded-xl hover:bg-primary/90 disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Address & Continue"}
          </button>

          {addresses.length > 0 ? (
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="w-full py-2 text-xs text-muted-foreground hover:text-foreground"
            >
              ← Back to saved addresses
            </button>
          ) : null}
        </form>
      )}

      <button
        type="button"
        onClick={onBack}
        className="w-full mt-4 py-2.5 font-body text-xs text-muted-foreground hover:text-foreground transition-colors text-center"
      >
        ← Back to Cart
      </button>
    </div>
  );
}
