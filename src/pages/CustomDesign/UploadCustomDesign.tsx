import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import PageLayout from "@/components/layout/PageLayout";
import { getPageMeta } from "@/config/pageRegistry";
import ImageUploadZone, { type UploadedImage } from "@/components/custom-design/ImageUploadZone";

const meta = getPageMeta("/custom-design/upload-custom-design");

export default function UploadCustomDesignPage() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload at least one reference image");
      return;
    }
    setSubmitting(true);
    try {
      const first = images[0];
      const imageBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(first.file);
      });

      const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await fetch(`${apiBase}/custom-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Custom Design Upload",
          phone: "0000000000",
          email: "",
          location: "India",
          size: "Custom",
          material: "Wood",
          imageBase64,
          notes,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Upload failed");

      toast.success("Design uploaded successfully", {
        description: "Our team will review your files and contact you shortly.",
      });
      setImages([]);
      setNotes("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageLayout meta={meta}>
      <motion.form
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto space-y-8"
      >
        <section>
          <h2 className="font-display text-xl font-bold text-[#8b1a1a] italic mb-4">Upload your design</h2>
          <p className="text-sm font-body text-[#4A2511]/70 mb-4">
            Share reference images for lamps, frames, temples, or personalized wooden art. JPG, PNG, or WEBP up to 5 files.
          </p>
          <ImageUploadZone images={images} onChange={setImages} maxFiles={5} />
        </section>

        <section>
          <label className="block text-xs uppercase tracking-wider text-[#8b1a1a]/50 font-body mb-2">
            Notes for our artisans
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-[#8b1a1a]/15 px-3 py-2 text-sm font-body focus:outline-none focus:ring-2 focus:ring-[#8b1a1a]/20"
            placeholder="Dimensions, material preference, delivery timeline..."
          />
        </section>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b1a1a] px-8 py-3 text-sm font-body font-semibold text-white hover:bg-[#6c1212] disabled:opacity-60"
        >
          {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {submitting ? "Uploading..." : "Submit design"}
        </button>
      </motion.form>
    </PageLayout>
  );
}
