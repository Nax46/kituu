import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { useAdminDbHealth } from "@/hooks/useAdminDbHealth";

export default function AdminDbBanner() {
  const { dbConnected, checking, message, retry } = useAdminDbHealth();

  if (checking && dbConnected === null) {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#E8D5C4]/15 bg-[#1B110F]/80 px-4 py-3 text-sm text-[#E8D5C4]/80">
        <Loader2 className="w-4 h-4 animate-spin" />
        Checking database connection…
      </div>
    );
  }

  if (dbConnected) return null;

  return (
    <div className="mb-4 rounded-xl border border-amber-500/35 bg-gradient-to-r from-amber-500/10 to-[#7E1E1E]/10 px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-100 text-sm">Database unavailable</p>
            <p className="text-xs text-[#E8D5C4]/75 mt-1 font-body max-w-xl">
              {message ||
                "MongoDB is not connected. Verify MONGO_URI in server/.env, your network, and Atlas IP allowlist. Start the API with: cd server && npm run dev"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void retry()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 px-3 py-1.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/10"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    </div>
  );
}
