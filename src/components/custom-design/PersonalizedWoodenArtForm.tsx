import { useState } from "react";
import { toast } from "sonner";
import { COLORS, FONTS, MATERIALS, SIZES } from "@/lib/customDesignConfig";
import CustomDesignSuccessDialog from "./CustomDesignSuccessDialog";
import { useCustomDesignSubmit } from "@/hooks/useCustomDesignSubmit";
import { cn } from "@/lib/utils";
import {
  fieldClass,
  FormField,
  FormSection,
  FormSelect,
  SubmitDesignButton,
  textareaClass,
} from "./formUi";

const PersonalizedWoodenArtForm = () => {
  const [name, setName] = useState("");
  const [customText, setCustomText] = useState("");
  const [fontId, setFontId] = useState(FONTS[0].id);
  const [size, setSize] = useState(SIZES[1]);
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [color, setColor] = useState(COLORS[0]);
  const { submit, submitting, successOpen, setSuccessOpen } = useCustomDesignSubmit();

  const font = FONTS.find((f) => f.id === fontId) ?? FONTS[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a name or title for your art piece");
      return;
    }

    const description = [
      `Title: ${name.trim()}`,
      customText.trim() ? `Custom text: ${customText.trim()}` : "",
      `Font: ${font.label}`,
      `Color/Finish: ${color}`,
    ]
      .filter(Boolean)
      .join(". ");

    const ok = await submit({
      category: "Personalized Wooden Art",
      description,
      size,
      material,
    });

    if (ok) {
      setName("");
      setCustomText("");
    }
  };

  return (
    <>
      <CustomDesignSuccessDialog open={successOpen} onOpenChange={setSuccessOpen} />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid lg:grid-cols-2 gap-6">
          <FormSection title="Your details">
            <div className="space-y-4">
              <FormField label="Name / Title">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sharma Family"
                  className={fieldClass}
                />
              </FormField>
              <FormField label="Custom text">
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  rows={3}
                  placeholder="Quote, date, or message to include..."
                  className={textareaClass}
                />
              </FormField>
              <FormField label="Font style">
                <div className="grid grid-cols-1 gap-2">
                  {FONTS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontId(f.id)}
                      className={cn(
                        "px-4 py-3 rounded-xl border text-left text-sm transition-colors",
                        fontId === f.id
                          ? "border-primary bg-primary/8 text-primary font-semibold"
                          : "border-[#8b1a1a]/15 hover:border-primary/30",
                      )}
                    >
                      <span className={f.className}>{f.label}</span>
                    </button>
                  ))}
                </div>
              </FormField>
              <div className="grid sm:grid-cols-2 gap-4">
                <FormSelect label="Size" value={size} onChange={setSize} options={SIZES} />
                <FormSelect label="Material" value={material} onChange={setMaterial} options={MATERIALS} />
              </div>
              <FormSelect label="Color / Finish" value={color} onChange={setColor} options={COLORS} />
            </div>
          </FormSection>

          <FormSection title="Preview">
            <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-[#F3EDE8] to-[#E8D5C4]/40 border border-[#8b1a1a]/15 flex flex-col items-center justify-center p-6 text-center">
              <p className="text-[10px] uppercase tracking-widest text-primary/45 font-body mb-3">
                {material} · {color}
              </p>
              <p className={cn("text-2xl sm:text-3xl font-bold text-[#4A2511] mb-2", font.className)}>
                {name || "Your Title"}
              </p>
              {customText && (
                <p className={cn("text-sm text-[#4A2511]/70 max-w-xs", font.className)}>{customText}</p>
              )}
              <p className="text-[10px] text-primary/40 font-body mt-4">{size}</p>
            </div>
          </FormSection>
        </div>

        <SubmitDesignButton submitting={submitting} />
      </form>
    </>
  );
};

export default PersonalizedWoodenArtForm;
