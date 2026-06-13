import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import OtpVerificationStep from "@/components/OtpVerificationStep";
import { useAuth } from "@/context/AuthContext";

export default function VerifyOtpPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { verifyOtp, resendOtp, isLoading } = useAuth();
  const email = searchParams.get("email") || "";
  const [error, setError] = useState("");

  if (!email) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-background px-4">
        <div className="max-w-md text-center">
          <h1 className="mb-3 font-display text-2xl italic text-[#8b1a1a] dark:text-primary">
            Missing email
          </h1>
          <p className="mb-6 text-sm text-muted-foreground">
            Start registration again to receive a verification code.
          </p>
          <Link to="/" className="text-sm font-semibold text-primary">
            ← Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md">
        <OtpVerificationStep
          email={email}
          isVerifying={isLoading}
          error={error || undefined}
          backLabel="Back to home"
          submitLabel="Verify & Continue"
          onBack={() => navigate("/")}
          onVerify={async (otp) => {
            setError("");
            try {
              await verifyOtp(email, otp);
              navigate("/account");
            } catch (err) {
              setError(err instanceof Error ? err.message : "Verification failed");
            }
          }}
          onResend={async () => {
            setError("");
            try {
              await resendOtp(email);
            } catch (err) {
              setError(err instanceof Error ? err.message : "Could not resend code");
            }
          }}
        />
      </div>
    </div>
  );
}
