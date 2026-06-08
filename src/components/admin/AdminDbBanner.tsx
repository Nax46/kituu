import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { useAdminDbHealth } from "@/hooks/useAdminDbHealth";
import { ADMIN_LOADER } from "@/lib/adminUi";
import { ADMIN_CARD } from "@/lib/adminUi";

export default function AdminDbBanner() {
  const { dbConnected, checking, message, retry } = useAdminDbHealth();

  if (checking && dbConnected === null) {
    return (
      <div className="mb-4 flex items-center gap-2 rounded-xl border border-[#8b1a1a]/12 bg-white px-4 py-3 text-sm text-muted-foreground shadow-sm">
        <Loader2 className={`w-4 h-4 animate-spin ${ADMIN_LOADER}`} />
      <div
        className={`${ADMIN_CARD} mb-4 flex items-center gap-2 text-sm text-muted-foreground`}
      >
        <Loader2 className="w-4 h-4 animate-spin text-primary" />
        Checking database connection…
      </div>
    );
  }

  if (dbConnected) return null;

  return (
    <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
    <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-900 text-sm">Database unavailable</p>
            <p className="text-xs text-amber-800/80 mt-1 font-body max-w-xl">
              {message ||
                "MongoDB is not connected. Set MONGODB_URI on Render (oncanvas-backend) and redeploy."}
            <p className="font-body font-semibold text-amber-900 text-sm">Database unavailable</p>
            <p className="text-xs text-amber-800/80 mt-1 font-body max-w-xl">
              {message ||
                "MongoDB is not connected. Verify MONGO_URI in server/.env and run: cd server && npm run dev"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void retry()}
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs font-body font-semibold text-amber-900 hover:bg-amber-100 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    </div>
  );
}
