import { useState } from "react";
import { toast } from "sonner";
import ImageUploadZone, { type UploadedImage } from "./ImageUploadZone";
import CustomDesignSuccessDialog from "./CustomDesignSuccessDialog";
import { useCustomDesignSubmit } from "@/hooks/useCustomDesignSubmit";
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
  const { submit, submitting, successOpen, setSuccessOpen } = useCustomDesignSubmit();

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

    const description = [
      notes.trim(),
      `Color/Finish: ${color}`,
      preferences.length ? `Preferences: ${preferences.join(", ")}` : "",
    ]
      .filter(Boolean)
      .join(". ");

    const ok = await submit({
      category: "Upload Custom Design",
      description: description || "Upload custom design request",
      size,
      material,
      images,
    });

    if (ok) {
      setImages([]);
      setNotes("");
      setPreferences([]);
    }
  };

  return (
    <>
      <CustomDesignSuccessDialog open={successOpen} onOpenChange={setSuccessOpen} />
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
                      : "border-[#8b1a1a]/20 text-[#4A2511]/80 hover:border-primary/40"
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
    </>
  );
};

export default UploadCustomDesignForm;
