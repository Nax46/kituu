import { useState } from "react";
import { toast } from "sonner";
import { COLORS, FONTS, MATERIALS, NAME_SHAPES } from "@/lib/customDesignConfig";
import CustomDesignSuccessDialog from "./CustomDesignSuccessDialog";
import { useCustomDesignSubmit } from "@/hooks/useCustomDesignSubmit";
import { cn } from "@/lib/utils";
import {
  fieldClass,
  FormField,
  FormSection,
  FormSelect,
  SubmitDesignButton,
} from "./formUi";

const CustomNameBoardForm = () => {
  const [name, setName] = useState("");
  const [fontId, setFontId] = useState(FONTS[0].id);
  const [color, setColor] = useState(COLORS[0]);
  const [material, setMaterial] = useState(MATERIALS[0]);
  const [shapeId, setShapeId] = useState(NAME_SHAPES[0].id);
  const { submit, submitting, successOpen, setSuccessOpen } = useCustomDesignSubmit();

  const font = FONTS.find((f) => f.id === fontId) ?? FONTS[0];
  const shape = NAME_SHAPES.find((s) => s.id === shapeId) ?? NAME_SHAPES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter the name for your board");
      return;
    }

    const description = [
      `Name: ${name.trim()}`,
      `Font: ${font.label}`,
      `Shape: ${shape.label}`,
      `Color/Finish: ${color}`,
    ].join(". ");

    const ok = await submit({
      category: "Custom Name Board",
      description,
      size: shape.label,
      material,
    });

    if (ok) setName("");
  };

  return (
    <>
      <CustomDesignSuccessDialog open={successOpen} onOpenChange={setSuccessOpen} />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid lg:grid-cols-2 gap-6">
          <FormSection title="Board details">
            <div className="space-y-4">
              <FormField label="Name">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. The Sharma Residence"
                  className={fieldClass}
                />
              </FormField>
              <FormField label="Font">
                <div className="grid grid-cols-1 gap-2">
                  {FONTS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFontId(f.id)}
                      className={cn(
                        "px-4 py-2.5 rounded-xl border text-left text-sm",
                        fontId === f.id ? "border-primary bg-primary/8" : "border-[#8b1a1a]/15",
                      )}
                    >
                      <span className={f.className}>{f.label}</span>
                    </button>
                  ))}
                </div>
              </FormField>
              <FormSelect label="Color / Finish" value={color} onChange={setColor} options={COLORS} />
              <FormSelect label="Material" value={material} onChange={setMaterial} options={MATERIALS} />
              <FormField label="Shape">
                <div className="grid grid-cols-2 gap-2">
                  {NAME_SHAPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setShapeId(s.id)}
                      className={cn(
                        "px-3 py-2 rounded-xl border text-xs font-body font-medium",
                        shapeId === s.id ? "border-primary bg-primary/8 text-primary" : "border-[#8b1a1a]/15",
                      )}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </FormField>
            </div>
          </FormSection>

          <FormSection title="Live preview">
            <div className="flex items-center justify-center min-h-[200px] p-6 bg-gradient-to-br from-[#F3EDE8] to-[#E8D5C4]/30 rounded-xl border border-[#8b1a1a]/10">
              <div
                className={cn(
                  "px-8 py-6 bg-[#8b1a1a]/90 shadow-lg min-w-[160px] text-center",
                  shape.className,
                )}
              >
                <p className={cn("text-xl sm:text-2xl font-bold text-[#F9F7F5]", font.className)}>
                  {name || "Your Name"}
                </p>
              </div>
            </div>
            <p className="text-xs text-center text-primary/45 font-body mt-3">
              {material} · {color}
            </p>
          </FormSection>
        </div>

        <SubmitDesignButton submitting={submitting} />
      </form>
    </>
  );
};

export default CustomNameBoardForm;
