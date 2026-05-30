import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, Shield } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { adminLogin } from "@/lib/adminApi";
import { isAdminAuthenticated, persistAdminSession } from "@/lib/adminAuth";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAdminAuthenticated()) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const from = (location.state as { from?: string } | null)?.from || "/admin/dashboard";

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await adminLogin(email.trim(), password);
      persistAdminSession(result.token, result.admin.email);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#140c0a] text-[#F5EDE4] grid place-items-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#E8D5C4]/15 bg-[#1B110F]/90 shadow-[0_30px_80px_rgba(0,0,0,0.45)] overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-[#E8D5C4]/10 bg-gradient-to-br from-[#7E1E1E]/20 to-transparent">
          <div className="w-12 h-12 rounded-xl bg-[#7E1E1E]/25 border border-[#7E1E1E]/30 flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#D9B8A0]" />
          </div>
          <h1 className="mt-4 font-display text-2xl text-white">OnCanvas Admin</h1>
          <p className="mt-1 font-body text-sm text-[#E8D5C4]/70">
            Dedicated admin access only. Customer accounts cannot enter here.
          </p>
        </div>

        <form className="p-6 sm:p-8 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-[#E8D5C4]/70 font-body">Admin email</span>
            <div className="mt-1 relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#E8D5C4]/50" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-11 rounded-xl border border-[#E8D5C4]/15 bg-[#2a1b17] pl-10 pr-3 text-sm text-[#F5EDE4]"
                placeholder="admin@oncanvas.art"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-wider text-[#E8D5C4]/70 font-body">Password</span>
            <div className="mt-1 relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#E8D5C4]/50" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full h-11 rounded-xl border border-[#E8D5C4]/15 bg-[#2a1b17] pl-10 pr-11 text-sm text-[#F5EDE4]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#E8D5C4]/70"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {error ? (
            <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-xl bg-[#7E1E1E] text-white font-semibold text-sm hover:bg-[#6c1818] disabled:opacity-70 inline-flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Signing in..." : "Sign in to admin panel"}
          </button>
        </form>
      </div>
    </div>
  );
}
