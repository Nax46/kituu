import React, { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { UploadCloud } from "lucide-react";
import { getApiUrl } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const CATEGORIES = [
  "Temple / Mandir",
  "Wall Art",
  "Lamps",
  "Photo Frames",
  "Corporate Gifts",
  "Other Custom",
];

const CustomOrderForm = () => {
  const { toast } = useToast();
  const { user, token, openAuthModal, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.mobileNumber || "",
    email: user?.email || "",
    category: "",
    budget: "",
    description: "",
    deliveryCity: "",
    expectedDeliveryDate: "",
    referenceImages: [] as string[],
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;

    Array.from(files).forEach((file) => {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "Error", description: "Each image must be under 5MB", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          referenceImages: [...prev.referenceImages, reader.result as string],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !token) {
      openAuthModal("login");
      toast({ title: "Sign in required", description: "Please log in to submit a custom order." });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/custom-orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          email: formData.email,
          category: formData.category,
          budget: formData.budget,
          description: formData.description,
          deliveryCity: formData.deliveryCity,
          expectedDeliveryDate: formData.expectedDeliveryDate || undefined,
          referenceImages: formData.referenceImages,
        }),
      });

      const json = await response.json();
      if (!response.ok) {
        if (json.code === "EMAIL_NOT_VERIFIED") {
          window.location.assign(`/verify-otp?email=${encodeURIComponent(json.email || formData.email)}`);
          return;
        }
        throw new Error(json.message || "Submission failed");
      }

      toast({
        title: "Success!",
        description: "Your custom order request has been submitted. We will contact you soon.",
      });
      setFormData({
        name: user?.name || "",
        phone: user?.mobileNumber || "",
        email: user?.email || "",
        category: "",
        budget: "",
        description: "",
        deliveryCity: "",
        expectedDeliveryDate: "",
        referenceImages: [],
      });
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Could not submit your request.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="custom-order" className="py-16 sm:py-24 px-4 bg-sand/10">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-display font-light text-foreground mb-4">
            Request Custom Design
          </h2>
          <p className="text-muted-foreground font-body max-w-xl mx-auto">
            Share your vision — category, budget, reference images, and delivery preferences. Our artisans will craft a bespoke piece for you.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card p-6 sm:p-10 rounded-sm border border-border shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium">Customer Name *</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Phone *</label>
              <input
                required
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })
                }
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Email *</label>
              <input
                required
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Category *</label>
              <select
                required
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              >
                <option value="">Select category</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Budget *</label>
              <input
                required
                type="text"
                placeholder="e.g. ₹15,000 – ₹25,000"
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Delivery City *</label>
              <input
                required
                type="text"
                value={formData.deliveryCity}
                onChange={(e) => setFormData({ ...formData, deliveryCity: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Expected Delivery Date</label>
              <input
                type="date"
                value={formData.expectedDeliveryDate}
                onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Description *</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe size, material, finish, and any special requirements..."
              className="w-full px-4 py-2 border border-border rounded-sm bg-transparent focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Reference Images</label>
            <div className="border-2 border-dashed border-border rounded-sm p-8 text-center hover:bg-muted/50 transition-colors">
              <input
                type="file"
                id="photo-upload"
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
              />
              <label htmlFor="photo-upload" className="cursor-pointer flex flex-col items-center gap-2">
                <UploadCloud className="w-8 h-8 text-muted-foreground" />
                <span className="text-sm font-medium text-foreground">
                  {formData.referenceImages.length
                    ? `${formData.referenceImages.length} image(s) selected — click to add more`
                    : "Click to upload reference images"}
                </span>
                <span className="text-xs text-muted-foreground">PNG, JPG — up to 5MB each</span>
              </label>
            </div>
          </div>

          <button
            disabled={loading}
            type="submit"
            className="w-full py-4 bg-primary text-primary-foreground font-body text-sm tracking-wider uppercase hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Custom Request"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default CustomOrderForm;
