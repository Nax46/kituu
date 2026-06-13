import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2, Mail, RefreshCw } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmailChangeOtpModalProps {
  open: boolean;
  currentEmail: string;
  newEmail: string;
  isVerifying: boolean;
  error?: string;
  onClose: () => void;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
}

const RESEND_COOLDOWN_SECONDS = 60;

type OtpUiState = "idle" | "loading" | "success" | "error" | "expired" | "resending";

function resolveUiState(
  isVerifying: boolean,
  resending: boolean,
  success: boolean,
  error?: string,
): OtpUiState {
  if (success) return "success";
  if (resending) return "resending";
  if (isVerifying) return "loading";
  if (error?.toLowerCase().includes("expired")) return "expired";
  if (error) return "error";
  return "idle";
}

export default function EmailChangeOtpModal({
  open,
  currentEmail,
  newEmail,
  isVerifying,
  error,
  onClose,
  onVerify,
  onResend,
}: EmailChangeOtpModalProps) {
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [canResend, setCanResend] = useState(false);

  const uiState = resolveUiState(isVerifying, resending, success, error);

  useEffect(() => {
    if (!open) {
      setOtp("");
      setSuccess(false);
      setResending(false);
      setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
      setCanResend(false);
      return;
    }
    setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
    setCanResend(false);
    setOtp("");
    setSuccess(false);
  }, [open, currentEmail, newEmail]);

  useEffect(() => {
    if (!open || success) return;
    if (resendSecondsLeft <= 0) {
      setCanResend(true);
      return;
    }
    const timer = window.setInterval(() => {
      setResendSecondsLeft((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, resendSecondsLeft, success]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6 || isVerifying || success) return;
    try {
      await onVerify(otp);
      setSuccess(true);
    } catch {
      // parent sets error message
    }
  };

  const handleResend = async () => {
    if (!canResend || resending || success) return;
    setResending(true);
    try {
      await onResend();
      setOtp("");
      setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
      setCanResend(false);
    } finally {
      setResending(false);
    }
  };

  const statusBanner = () => {
    if (uiState === "success") {
      return (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Email updated successfully</p>
            <p className="mt-0.5 text-xs opacity-90">Your account email is now {newEmail}</p>
          </div>
        </div>
      );
    }
    if (uiState === "expired") {
      return (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-200">
          <Clock className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Code expired</p>
            <p className="mt-0.5 text-xs opacity-90">Request a new verification code to continue.</p>
          </div>
        </div>
      );
    }
    if (uiState === "error" && error) {
      return (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent
        className={cn(
          "max-w-md border-border p-0 overflow-hidden",
          "bg-background text-foreground",
          "dark:bg-card dark:border-border",
        )}
      >
        <div className="relative p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-primary/10 blur-3xl dark:bg-primary/20" />

          <div className="relative z-10">
            <div className="mb-5 flex justify-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/25 bg-primary/10 dark:border-primary/30 dark:bg-primary/15">
                <Mail className="h-5 w-5 text-primary" />
              </div>
            </div>

            <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-[0.35em] text-primary/60">
              OnCanvas
            </p>
            <h2 className="mb-2 text-center font-display text-2xl font-semibold italic text-foreground">
              Verify email change
            </h2>
            <p className="mb-2 text-center text-sm leading-relaxed text-muted-foreground">
              Enter the 6-digit code sent to{" "}
              <span className="font-semibold text-foreground">{currentEmail}</span>
            </p>
            <p className="mb-5 text-center text-xs text-muted-foreground">
              After verification, your email will change to{" "}
              <span className="font-semibold text-foreground">{newEmail}</span>
            </p>

            {statusBanner()}

            {success ? (
              <Button type="button" className="h-12 w-full rounded-xl" onClick={onClose}>
                Done
              </Button>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="flex justify-center">
                  <InputOTP
                    maxLength={6}
                    value={otp}
                    onChange={setOtp}
                    disabled={isVerifying || resending || uiState === "expired"}
                  >
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, i) => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          className={cn(
                            "h-11 w-10 border-border bg-background text-base sm:h-12 sm:w-11",
                            "dark:bg-muted/40",
                            "data-[active=true]:border-primary/50 data-[active=true]:ring-primary/20",
                          )}
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                </div>

                <div className="text-center">
                  {!canResend ? (
                    <p className="text-xs text-muted-foreground">
                      Resend available in{" "}
                      <span className="font-semibold tabular-nums text-primary">
                        {formatTime(resendSecondsLeft)}
                      </span>
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">You can request a new code now</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isVerifying || otp.length !== 6 || resending}
                  className="h-12 w-full rounded-xl"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & Update Email"
                  )}
                </Button>

                <button
                  type="button"
                  onClick={() => void handleResend()}
                  disabled={!canResend || resending || isVerifying}
                  className={cn(
                    "flex w-full items-center justify-center gap-2 text-sm transition-colors",
                    canResend && !resending
                      ? "text-primary hover:text-primary/80"
                      : "cursor-not-allowed text-muted-foreground/50",
                  )}
                >
                  {resending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Sending new code...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Resend verification code
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full text-center text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Cancel email change
                </button>
              </form>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
