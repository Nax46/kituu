import { Loader2, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full h-11 px-4 rounded-xl border border-[#7D624D]/15 bg-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-primary/20";

export const textareaClass =
  "w-full px-4 py-3 rounded-xl border border-[#7D624D]/15 bg-white font-body text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-primary/35";

export const labelClass = "block text-xs uppercase tracking-wider text-primary/50 font-body mb-1.5";

export function FormField({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

export function FormSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <FormField label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={fieldClass}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </FormField>
  );
}

export function SubmitDesignButton({
  submitting,
  label = "Submit Design",
}: {
  submitting: boolean;
  label?: string;
}) {
  return (
    <button
      type="submit"
      disabled={submitting}
      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-10 py-3.5 rounded-xl bg-primary text-primary-foreground font-body font-semibold text-sm hover:bg-primary/90 disabled:opacity-70 min-h-[48px] transition-colors"
    >
      {submitting ? (
        <>
          <Loader2 className="w-5 h-5 animate-spin" /> Submitting...
        </>
      ) : (
        <>
          <Send className="w-5 h-5" /> {label}
        </>
      )}
    </button>
  );
}

export function FormSection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-2xl border border-[#7D624D]/10 bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(125,98,77,0.06)]", className)}>
      <h2 className="font-display text-lg sm:text-xl font-bold text-primary italic mb-4">{title}</h2>
      {children}
    </section>
  );
}
