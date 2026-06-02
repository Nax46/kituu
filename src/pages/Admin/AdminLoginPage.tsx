import { useState, type FormEvent } from "react";
import { Eye, EyeOff, Loader2, Lock, Mail, Shield } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { adminLogin } from "@/lib/adminApi";
import { isAdminAuthenticated, persistAdminSession } from "@/lib/adminAuth";
import { ADMIN_BTN_PRIMARY, ADMIN_INPUT } from "@/lib/adminUi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_SHELL,
} from "@/lib/adminUi";
import FixedSiteHeader from "@/components/layout/FixedSiteHeader";
import HeaderSpacer from "@/components/layout/HeaderSpacer";
import Footer from "@/components/home/Footer";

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
    <div className="min-h-screen bg-[#fffaf8] text-[#4A2511] grid place-items-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-[#8b1a1a]/12 bg-white shadow-[0_20px_60px_rgba(139,26,26,0.08)] overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-[#8b1a1a]/10 bg-gradient-to-r from-[#fffaf8] to-white">
          <div className="w-12 h-12 rounded-xl bg-[#8b1a1a]/10 border border-[#8b1a1a]/15 flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#8b1a1a]" />
          </div>
          <h1 className="mt-4 font-display text-2xl text-[#4A2511]">OnCanvas Admin</h1>
          <p className="mt-1 font-body text-sm text-muted-foreground">
            Dedicated admin access only. Customer accounts cannot enter here.
          </p>
        </div>

        <form className="p-6 sm:p-8 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-body">Admin email</span>
            <div className="mt-1 relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={`${ADMIN_INPUT} pl-10`}
                placeholder="admin@oncanvas.art"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-xs uppercase tracking-wider text-muted-foreground font-body">Password</span>
            <div className="mt-1 relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className={`${ADMIN_INPUT} pl-10 pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-[#4A2511]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </label>

          {error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 font-body">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className={`w-full h-11 ${ADMIN_BTN_PRIMARY}`}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {loading ? "Signing in..." : "Sign in to admin panel"}
          </button>
        </form>
      </div>
    <div className={ADMIN_SHELL}>
      <FixedSiteHeader />
      <HeaderSpacer />

      <main className="max-w-md mx-auto px-4 py-12 sm:py-16">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-primary mx-auto flex items-center justify-center mb-4 border-2 border-primary/20">
            <Shield className="w-7 h-7 text-primary-foreground" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground font-body mb-2">
            Administration
          </p>
          <h1 className="font-display text-3xl font-light text-foreground">Admin Sign In</h1>
          <p className="mt-2 text-sm font-body text-muted-foreground">
            Customer accounts cannot access this area.
          </p>
        </div>

        <div className={ADMIN_CARD}>
          <form className="space-y-4" onSubmit={onSubmit}>
            <label className="block">
              <span className="text-xs font-body font-medium text-muted-foreground">Admin email</span>
              <div className="mt-1.5 relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className={`${ADMIN_INPUT} pl-10`}
                  placeholder="admin@oncanvas.art"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-xs font-body font-medium text-muted-foreground">Password</span>
              <div className="mt-1.5 relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${ADMIN_INPUT} pl-10 pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            {error ? (
              <div className="rounded-xl border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm text-destructive font-body">
                {error}
              </div>
            ) : null}

            <button type="submit" disabled={loading} className={`${ADMIN_BTN_PRIMARY} w-full h-11`}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "Signing in…" : "Sign in to admin panel"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center">
          <Link to="/" className="text-sm font-body text-primary hover:underline">
            ← Back to storefront
          </Link>
        </p>
      </main>

      <Footer />
    </div>
  );
}
