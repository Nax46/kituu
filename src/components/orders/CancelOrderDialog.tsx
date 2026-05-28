import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { authFetch } from "@/lib/api";
import {
  type UserOrder,
  CANCEL_REASON_OPTIONS,
  type CancelReasonId,
  buildCancelReasonText,
} from "@/lib/orders";
import { cn } from "@/lib/utils";

interface CancelOrderDialogProps {
  order: UserOrder;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCancelled: (order: UserOrder) => void;
}

type Step = "reason" | "confirm";

const CancelOrderDialog = ({ order, open, onOpenChange, onCancelled }: CancelOrderDialogProps) => {
  const [step, setStep] = useState<Step>("reason");
  const [reasonId, setReasonId] = useState<CancelReasonId | "">("");
  const [otherText, setOtherText] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const reset = () => {
    setStep("reason");
    setReasonId("");
    setOtherText("");
    setCancelling(false);
  };

  useEffect(() => {
    if (!open) reset();
  }, [open]);

  const reasonText = buildCancelReasonText(reasonId, otherText);
  const otherInvalid = reasonId === "other" && otherText.trim().length < 10;
  const canContinue = !!reasonText && !otherInvalid;

  const handleContinue = () => {
    if (!canContinue) {
      if (reasonId === "other" && otherInvalid) {
        toast.error("Please describe your reason (at least 10 characters)");
      } else {
        toast.error("Please select a reason for cancellation");
      }
      return;
    }
    setStep("confirm");
  };

  const handleCancelOrder = async () => {
    if (!reasonText) return;
    setCancelling(true);
    try {
      const res = (await authFetch(`/user-orders/${order._id}/cancel`, {
        method: "POST",
        body: JSON.stringify({
          reason: reasonText,
          reasonCode: reasonId,
        }),
      })) as { success?: boolean; data?: UserOrder; message?: string };
      if (res.data) onCancelled(res.data);
      toast.success(res.message || "Order cancelled successfully");
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not cancel order");
    } finally {
      setCancelling(false);
    }
  };

  const refundNote =
    order.paymentMethod === "cod"
      ? "No payment was collected for this Cash on Delivery order."
      : "If payment was captured, refund will be processed within 5–7 business days to your original payment method.";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-md p-0 gap-0 overflow-hidden border-[#8b1a1a]/15 sm:rounded-2xl"
        overlayClassName="bg-black/60"
      >
        <DialogHeader className="px-5 pt-5 pb-3 text-left space-y-1 border-b border-[#8b1a1a]/10 bg-gradient-to-r from-[#fffaf8] to-white">
          <DialogTitle className="font-display text-lg text-[#4A2511]">
            {step === "reason" ? "Why do you want to cancel?" : "Confirm cancellation"}
          </DialogTitle>
          <DialogDescription className="font-body text-xs text-muted-foreground">
            Order #{order.orderNumber} · ₹{order.totalAmount.toLocaleString("en-IN")}
          </DialogDescription>
        </DialogHeader>

        {step === "reason" ? (
          <div className="px-5 py-4 max-h-[min(60vh,420px)] overflow-y-auto">
            <p className="text-xs text-muted-foreground font-body mb-3">
              Select a reason so we can improve your experience (required).
            </p>
            <fieldset className="space-y-2">
              {CANCEL_REASON_OPTIONS.map((option) => {
                const selected = reasonId === option.id;
                return (
                  <label
                    key={option.id}
                    className={cn(
                      "flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors",
                      selected
                        ? "border-[#8b1a1a] bg-[#8b1a1a]/5 ring-1 ring-[#8b1a1a]/20"
                        : "border-[#8b1a1a]/12 hover:border-[#8b1a1a]/25 hover:bg-[#faf8f6]"
                    )}
                  >
                    <input
                      type="radio"
                      name={`cancel-reason-${order._id}`}
                      value={option.id}
                      checked={selected}
                      onChange={() => setReasonId(option.id)}
                      className="mt-0.5 accent-[#8b1a1a]"
                    />
                    <span className="text-sm font-body text-[#4A2511] leading-snug">{option.label}</span>
                  </label>
                );
              })}
            </fieldset>

            {reasonId === "other" && (
              <div className="mt-3">
                <label className="text-xs font-medium text-muted-foreground font-body block mb-1.5">
                  Tell us more <span className="text-primary">*</span>
                </label>
                <textarea
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  placeholder="Please describe why you want to cancel this order..."
                  rows={3}
                  maxLength={200}
                  className={cn(
                    "w-full rounded-xl border px-3 py-2 text-sm font-body resize-none focus:outline-none focus:ring-2 focus:ring-[#8b1a1a]/25",
                    otherInvalid && otherText.length > 0
                      ? "border-red-300"
                      : "border-[#8b1a1a]/15"
                  )}
                />
                <p className="text-[10px] text-muted-foreground mt-1 text-right">
                  {otherText.trim().length}/200 (min 10)
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="px-5 py-4 space-y-4">
            <div className="flex gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-xs font-body text-amber-900 leading-relaxed">
                Once cancelled, this order cannot be restored. You will need to place a new order if you
                change your mind.
              </p>
            </div>
            <div className="rounded-xl border border-[#8b1a1a]/10 bg-[#faf8f6] p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">
                Your reason
              </p>
              <p className="text-sm font-body text-[#4A2511]">{reasonText}</p>
            </div>
            <p className="text-[11px] text-muted-foreground font-body leading-relaxed">{refundNote}</p>
          </div>
        )}

        <div className="flex gap-2 px-5 py-4 border-t border-[#8b1a1a]/10 bg-[#faf8f6]">
          {step === "reason" ? (
            <>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 py-2.5 rounded-xl border border-[#8b1a1a]/15 text-sm font-semibold text-[#4A2511] hover:bg-white"
              >
                Keep order
              </button>
              <button
                type="button"
                disabled={!canContinue}
                onClick={handleContinue}
                className="flex-1 py-2.5 rounded-xl bg-[#8b1a1a] text-white text-sm font-semibold hover:bg-[#6c1212] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setStep("reason")}
                className="flex-1 py-2.5 rounded-xl border border-[#8b1a1a]/15 text-sm font-semibold text-[#4A2511] hover:bg-white disabled:opacity-60"
              >
                Go back
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancelOrder}
                className="flex-1 py-2.5 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 inline-flex items-center justify-center gap-2"
              >
                {cancelling ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    Cancel order
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CancelOrderDialog;
