import React, { useEffect, useState, useCallback } from "react";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface OtpVerificationStepProps {
  email: string;
  expiresInMinutes?: number;
  onVerify: (otp: string) => Promise<void>;
  onResend: () => Promise<void>;
  onBack?: () => void;
  isVerifying?: boolean;
  title?: string;
  submitLabel?: string;
  backLabel?: string;
  error?: string;
}

const RESEND_COOLDOWN_SECONDS = 60;

const OtpVerificationStep: React.FC<OtpVerificationStepProps> = ({
  email,
  expiresInMinutes = 10,
  onVerify,
  onResend,
  onBack,
  isVerifying = false,
  title = "Verify your email",
  submitLabel = "Verify & Create Account",
  backLabel = "Back to registration",
  error,
}) => {
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);
  const [resendSecondsLeft, setResendSecondsLeft] = useState(RESEND_COOLDOWN_SECONDS);
  const [canResend, setCanResend] = useState(false);

  const resetCountdown = useCallback(() => {
    setResendSecondsLeft(RESEND_COOLDOWN_SECONDS);
    setCanResend(false);
    setOtp("");
  }, []);

  useEffect(() => {
    resetCountdown();
  }, [email, resetCountdown]);

  useEffect(() => {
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
  }, [resendSecondsLeft, email]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return;
    await onVerify(otp);
  };

  const handleResend = async () => {
    if (!canResend || resending) return;
    setResending(true);
    try {
      await onResend();
      resetCountdown();
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 flex items-center gap-1.5 self-start text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {backLabel}
        </button>
      ) : null}

      <div
        className={cn(
          "relative overflow-hidden rounded-2xl border border-[#8b1a1a]/15 bg-card p-5 shadow-sm sm:p-7",
          "dark:border-border dark:shadow-[0_20px_60px_rgba(0,0,0,0.35)]",
        )}
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#8b1a1a]/10 blur-3xl dark:bg-[#8b1a1a]/20" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-[#D2691E]/10 blur-2xl dark:bg-[#D2691E]/15" />

        <div className="relative z-10">
          <div className="mb-5 flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#8b1a1a]/25 bg-[#8b1a1a]/10 dark:border-primary/30 dark:bg-primary/15">
              <Mail className="h-5 w-5 text-[#8b1a1a] dark:text-primary" />
            </div>
          </div>

          <p className="mb-1 text-center text-[10px] font-semibold uppercase tracking-[0.35em] text-[#8b1a1a]/60 dark:text-primary/70">
            OnCanvas
          </p>
          <h2 className="mb-2 text-center font-display text-2xl font-semibold italic text-[#2c1212] dark:text-foreground sm:text-[1.65rem]">
            {title}
          </h2>
          <p className="mb-6 text-center font-body text-xs leading-relaxed text-muted-foreground sm:text-sm">
            Enter the 6-digit code sent to{" "}
            <span className="font-semibold text-foreground">{email}</span>
          </p>

          {error ? (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-destructive" />
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={setOtp} disabled={isVerifying}>
                <InputOTPGroup>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className={cn(
                        "h-11 w-10 border-[#8b1a1a]/20 bg-background text-base text-foreground sm:h-12 sm:w-11",
                        "dark:border-border dark:bg-muted/40",
                        "data-[active=true]:border-[#8b1a1a]/50 data-[active=true]:ring-[#8b1a1a]/20",
                        "dark:data-[active=true]:border-primary/60 dark:data-[active=true]:ring-primary/30",
                      )}
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            <div className="text-center">
              {!canResend ? (
                <p className="font-body text-xs text-muted-foreground">
                  Resend available in{" "}
                  <span className="font-semibold tabular-nums text-[#8b1a1a] dark:text-primary">
                    {formatTime(resendSecondsLeft)}
                  </span>
                </p>
              ) : (
                <p className="font-body text-xs text-muted-foreground">You can request a new code now</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={isVerifying || otp.length !== 6}
              className={cn(
                "h-12 w-full rounded-xl bg-[#8b1a1a] font-semibold text-white shadow-lg shadow-[#8b1a1a]/25 sm:h-14 sm:rounded-2xl",
                "transition-all duration-300 hover:scale-[1.01] hover:bg-[#6c1212]",
                "disabled:pointer-events-none disabled:opacity-45",
              )}
            >
              {isVerifying ? <Loader2 className="h-5 w-5 animate-spin" /> : submitLabel}
            </Button>
          </form>

          <button
            type="button"
            onClick={handleResend}
            disabled={!canResend || resending}
            className={cn(
              "mt-4 w-full font-body text-sm transition-colors",
              canResend
                ? "text-[#8b1a1a] hover:text-[#6c1212] dark:text-primary dark:hover:text-primary/80"
                : "cursor-not-allowed text-muted-foreground/50",
            )}
          >
            {resending ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Sending new code...
              </span>
            ) : (
              "Resend verification code"
            )}
          </button>

          <p className="mt-5 text-center font-body text-[10px] leading-relaxed text-muted-foreground sm:text-[11px]">
            Code expires in {expiresInMinutes} minutes. Check your spam folder if you don&apos;t see
            it.
          </p>
        </div>
      </div>
    </div>
  );
};

export default OtpVerificationStep;
