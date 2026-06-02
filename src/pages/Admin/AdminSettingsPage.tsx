import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { fetchAdminSettings, saveAdminSettings } from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_TEXT_LABEL,
  ADMIN_LABEL,
  formatAdminError,
} from "@/lib/adminUi";

export default function AdminSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    storeName: "",
    contactNumber: "",
    email: "",
    storeAddress: "",
    shippingCharges: "",
    freeShippingThreshold: "",
    gstPercent: "",
    facebook: "",
    instagram: "",
    twitter: "",
    youtube: "",
  });

  useEffect(() => {
    setError("");
    fetchAdminSettings()
      .then((raw) => {
        const s = raw as Record<string, unknown>;
        const social = (s.socialLinks || {}) as Record<string, string>;
        setForm({
          storeName: String(s.storeName || ""),
          contactNumber: String(s.contactNumber || ""),
          email: String(s.email || ""),
          storeAddress: String(s.storeAddress || ""),
          shippingCharges: String(s.shippingCharges ?? ""),
          freeShippingThreshold: String(s.freeShippingThreshold ?? ""),
          gstPercent: String(s.gstPercent ?? ""),
          facebook: social.facebook || "",
          instagram: social.instagram || "",
          twitter: social.twitter || "",
          youtube: social.youtube || "",
        });
      })
      .catch((e) => setError(formatAdminError(e)))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdminSettings({
        storeName: form.storeName,
        contactNumber: form.contactNumber,
        email: form.email,
        storeAddress: form.storeAddress,
        shippingCharges: Number(form.shippingCharges),
        freeShippingThreshold: Number(form.freeShippingThreshold),
        gstPercent: Number(form.gstPercent),
        socialLinks: {
          facebook: form.facebook,
          instagram: form.instagram,
          twitter: form.twitter,
          youtube: form.youtube,
        },
      });
      toast.success("Settings saved to database");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className={ADMIN_HEADING}>Store settings</h1>
      {error ? <p className="text-sm text-red-600 font-body">{error}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <form onSubmit={submit} className={`${ADMIN_CARD} space-y-4`}>
        <label className="block sm:col-span-2">
          <span className={ADMIN_LABEL}>Store address</span>
          <textarea
            value={form.storeAddress}
            onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
            rows={2}
            className={`${ADMIN_INPUT} mt-1 min-h-[72px]`}
          />
        </label>
        {[
          ["storeName", "Store name"],
          ["contactNumber", "Contact number"],
          ["email", "Support email"],
          ["shippingCharges", "Shipping charges (₹)"],
          ["freeShippingThreshold", "Free shipping threshold (₹)"],
          ["gstPercent", "GST %"],
        ].map(([key, label]) => (
          <label key={key} className="block">
            <span className={ADMIN_TEXT_LABEL}>{label}</span>
            <span className={ADMIN_LABEL}>{label}</span>
            <input
              value={form[key as keyof typeof form]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className={`${ADMIN_INPUT} mt-1`}
            />
          </label>
        ))}
        <p className="text-sm font-semibold text-[#4A2511] pt-2 font-body">Social links</p>
        {(["facebook", "instagram", "twitter", "youtube"] as const).map((key) => (
          <label key={key} className="block">
            <span className={`${ADMIN_TEXT_LABEL} capitalize`}>{key}</span>
        <p className="text-sm font-semibold text-foreground pt-2">Social links</p>
        {(["facebook", "instagram", "twitter", "youtube"] as const).map((key) => (
          <label key={key} className="block">
            <span className={`${ADMIN_LABEL} capitalize`}>{key}</span>
            <input
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
              className={`${ADMIN_INPUT} mt-1`}
            />
          </label>
        ))}
        <button
          type="submit"
          disabled={saving}
          className={`${ADMIN_BTN_PRIMARY} disabled:opacity-60`}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Save settings
        </button>
      </form>
    </div>
  );
}
