import { useState } from "react";
import { toast } from "sonner";
import ImageUploadZone, { type UploadedImage } from "./ImageUploadZone";
import { COLORS, LAMP_TYPES, MATERIALS, SIZES } from "@/lib/customDesignConfig";
import {
  FormField,
  FormSection,
  FormSelect,
  SubmitDesignButton,
  textareaClass,
} from "./formUi";
import { cn } from "@/lib/utils";

const CustomLampDesignForm = () => {
  const [lampType, setLampType] = useState(LAMP_TYPES[0]);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [color, setColor] = useState(COLORS[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    toast.success("Lamp design submitted!", {
      description: "Our lighting specialist will contact you with a concept sketch.",
    });
    setImages([]);
    setNotes("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <FormSection title="Design type">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {LAMP_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setLampType(type)}
              className={cn(
                "px-4 py-3 rounded-xl border text-sm font-body font-medium text-left transition-colors",
                lampType === type
                  ? "border-primary bg-primary/8 text-primary"
                  : "border-[#7D624D]/15 hover:border-primary/30",
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </FormSection>

      <FormSection title="Reference image (optional)">
        <ImageUploadZone images={images} onChange={setImages} maxFiles={4} />
      </FormSection>

      <FormSection title="Specifications">
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <FormSelect label="Material" value={material} onChange={setMaterial} options={MATERIALS} />
          <FormSelect label="Color / Finish" value={color} onChange={setColor} options={COLORS} />
          <FormSelect label="Size" value={size} onChange={setSize} options={SIZES} />
        </div>
        <FormField label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="Bulb type, dimmer, cord length, engraving, or mood (warm/cool)..."
            className={textareaClass}
          />
        </FormField>
      </FormSection>

      <SubmitDesignButton submitting={submitting} label="Submit Design" />
    </form>
  );
};

export default CustomLampDesignForm;
