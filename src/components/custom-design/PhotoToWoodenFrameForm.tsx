import { useState } from "react";
import { toast } from "sonner";
import ImageUploadZone, { type UploadedImage } from "./ImageUploadZone";
import { COLORS, FRAME_STYLES, MATERIALS, SIZES } from "@/lib/customDesignConfig";
import {
  FormField,
  FormSection,
  FormSelect,
  SubmitDesignButton,
  textareaClass,
} from "./formUi";

const PhotoToWoodenFrameForm = () => {
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [frameStyle, setFrameStyle] = useState(FRAME_STYLES[0]);
  const [size, setSize] = useState(SIZES[1]);
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload a photo for your frame");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));
    setSubmitting(false);
    toast.success("Frame request submitted!", {
      description: "We'll confirm crop and engraving details with you.",
    });
    setImages([]);
    setNotes("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6">
        <FormSection title="Upload photo">
          <ImageUploadZone images={images} onChange={setImages} maxFiles={3} />
        </FormSection>

        <FormSection title="Preview">
          <div className="aspect-[3/4] max-w-sm mx-auto rounded-xl border-8 border-[#7D624D]/30 bg-[#F3EDE8] overflow-hidden shadow-inner flex items-center justify-center">
            {images[0] ? (
              <img src={images[0].preview} alt="" className="w-full h-full object-cover" />
            ) : (
              <p className="text-sm text-primary/40 font-body px-6 text-center">
                Your photo preview will appear here
              </p>
            )}
          </div>
          <p className="text-center text-xs text-primary/50 font-body mt-3">{frameStyle}</p>
        </FormSection>
      </div>

      <FormSection title="Frame options">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          <FormSelect label="Frame style" value={frameStyle} onChange={setFrameStyle} options={FRAME_STYLES} />
          <FormSelect label="Frame size" value={size} onChange={setSize} options={SIZES} />
          <FormSelect label="Material" value={material} onChange={setMaterial} options={MATERIALS} />
        </div>
        <FormField label="Notes">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            placeholder="Caption, engraving, orientation, or gift message..."
            className={textareaClass}
          />
        </FormField>
      </FormSection>

      <SubmitDesignButton submitting={submitting} />
    </form>
  );
};

export default PhotoToWoodenFrameForm;
