import { useState } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CANCELLATION_REASONS } from "@/lib/orderCancellation";

interface CancelOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderRef: string;
  onConfirm: (reason: string) => Promise<void>;
}

export default function CancelOrderDialog({
  open,
  onOpenChange,
  orderRef,
  onConfirm,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState(CANCELLATION_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const finalReason = reason === "Other" ? customReason.trim() : reason;

  const handleConfirm = async () => {
    if (!finalReason) {
      setError("Please provide a cancellation reason.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await onConfirm(finalReason);
      onOpenChange(false);
      setReason(CANCELLATION_REASONS[0]);
      setCustomReason("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Could not cancel order");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !loading && onOpenChange(v)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-[#8b1a1a]">Cancel order?</DialogTitle>
          <DialogDescription className="font-body">
            Order <span className="font-semibold">{orderRef}</span> will be cancelled. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-1">
          <label className="block text-xs font-body font-semibold uppercase tracking-wider text-[#4A2511]/60">
            Reason
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as typeof reason)}
            disabled={loading}
            className="w-full h-10 rounded-xl border border-[#8b1a1a]/15 px-3 text-sm font-body"
          >
            {CANCELLATION_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {reason === "Other" ? (
            <textarea
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              rows={3}
              placeholder="Tell us why you're cancelling…"
              disabled={loading}
              className="w-full rounded-xl border border-[#8b1a1a]/15 px-3 py-2 text-sm font-body resize-none"
            />
          ) : null}
          {error ? <p className="text-sm text-rose-600 font-body">{error}</p> : null}
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <button
            type="button"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className="px-4 py-2 rounded-xl border border-[#8b1a1a]/15 text-sm font-body font-semibold text-[#4A2511]"
          >
            Keep order
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleConfirm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-body font-semibold hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Confirm cancellation
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
