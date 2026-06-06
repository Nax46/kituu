import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useAuth } from "@/context/AuthContext";

export default function VerifyOtpPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyOtp, resendOtp, isLoading } = useAuth();
  const email = searchParams.get("email") || "";
  const [otp, setOtp] = useState("");
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    await verifyOtp(email, otp);
    navigate("/account");
  };

  const handleResend = async () => {
    if (!email) return;
    setResending(true);
    try {
      await resendOtp(email);
    } finally {
      setResending(false);
    }
  };

  if (!email) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <h1 className="font-display text-2xl text-[#8b1a1a] italic mb-3">Missing email</h1>
          <p className="text-sm text-muted-foreground mb-6">Start registration again to receive a verification code.</p>
          <Link to="/" className="text-primary font-semibold text-sm">← Back to home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-background">
      <div className="w-full max-w-md rounded-2xl border border-[#8b1a1a]/15 bg-card p-8 shadow-sm">
        <p className="text-[10px] uppercase tracking-[0.35em] text-[#8b1a1a]/50 text-center mb-2">OnCanvas</p>
        <h1 className="font-display text-3xl text-[#8b1a1a] italic text-center mb-2">Verify your email</h1>
        <p className="text-sm text-muted-foreground text-center mb-8 font-body">
          Enter the 6-digit code sent to <strong className="text-foreground">{email}</strong>
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp}>
              <InputOTPGroup>
                {Array.from({ length: 6 }).map((_, i) => (
                  <InputOTPSlot key={i} index={i} className="border-[#8b1a1a]/20" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          <button
            type="submit"
            disabled={isLoading || otp.length !== 6}
            className="w-full py-3.5 rounded-xl bg-[#8b1a1a] text-white font-body text-sm font-semibold tracking-wider uppercase hover:bg-[#6c1212] disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            Verify & Continue
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending}
          className="w-full mt-4 text-sm text-[#8b1a1a]/70 hover:text-[#8b1a1a] font-body"
        >
          {resending ? "Sending..." : "Resend code"}
        </button>

        <p className="text-xs text-center text-muted-foreground mt-6">
          Code expires in 10 minutes. Check your spam folder if you don&apos;t see it.
        </p>
      </div>
    </div>
  );
}
