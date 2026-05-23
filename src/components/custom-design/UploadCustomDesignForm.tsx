import { useState } from "react";
import { toast } from "sonner";
import ImageUploadZone, { type UploadedImage } from "./ImageUploadZone";
import {
  COLORS,
  DESIGN_PREFERENCES,
  MATERIALS,
  SIZES,
} from "@/lib/customDesignConfig";
import {
  FormField,
  FormSection,
  FormSelect,
  SubmitDesignButton,
  textareaClass,
} from "./formUi";

const UploadCustomDesignForm = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [notes, setNotes] = useState("");
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [color, setColor] = useState(COLORS[0]);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const togglePreference = (pref: string) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload at least one design file");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    toast.success("Design submitted!", {
      description: "Our workshop will review your files within 48 hours.",
    });
    setImages([]);
    setNotes("");
    setPreferences([]);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Upload your design">
        <ImageUploadZone images={images} onChange={setImages} maxFiles={8} />
      </FormSection>

      <FormSection title="Specifications">
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <FormSelect label="Material" value={material} onChange={setMaterial} options={MATERIALS} />
          <FormSelect label="Size" value={size} onChange={setSize} options={SIZES} />
          <FormSelect label="Color / Finish" value={color} onChange={setColor} options={COLORS} />
        </div>
        <FormField label="Design preferences">
          <div className="flex flex-wrap gap-2">
            {DESIGN_PREFERENCES.map((pref) => (
              <button
                key={pref}
                type="button"
                onClick={() => togglePreference(pref)}
                className={`px-3 py-1.5 rounded-full text-xs font-body font-medium border transition-colors ${
                  preferences.includes(pref)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-[#7D624D]/20 text-[#4A2511]/80 hover:border-primary/40"
                }`}
              >
                {pref}
              </button>
            ))}
          </div>
        </FormField>
      </FormSection>

      <FormSection title="Additional notes">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={5}
          placeholder="Dimensions, engraving text, placement, timeline, or special instructions..."
          className={textareaClass}
        />
      </FormSection>

      <SubmitDesignButton submitting={submitting} label="Submit Design" />
    </form>
  );
};

export default UploadCustomDesignForm;
