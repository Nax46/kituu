import { useState } from "react";
import ImageUploadZone, { type UploadedImage } from "./ImageUploadZone";
import CustomDesignSuccessDialog from "./CustomDesignSuccessDialog";
import { useCustomDesignSubmit } from "@/hooks/useCustomDesignSubmit";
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
  const { submit, submitting, successOpen, setSuccessOpen } = useCustomDesignSubmit();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const description = [
      notes.trim(),
      `Lamp type: ${lampType}`,
      `Color/Finish: ${color}`,
    ]
      .filter(Boolean)
      .join(". ");

    const ok = await submit({
      category: `Custom Lamp — ${lampType}`,
      description: description || `Custom lamp design — ${lampType}`,
      size,
      material,
      images: images.length ? images : undefined,
    });

    if (ok) {
      setImages([]);
      setNotes("");
    }
  };

  return (
    <>
      <CustomDesignSuccessDialog open={successOpen} onOpenChange={setSuccessOpen} />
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
                    : "border-[#8b1a1a]/15 hover:border-primary/30",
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
    </>
  );
};

export default CustomLampDesignForm;
