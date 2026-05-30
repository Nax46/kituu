import { useCallback, useEffect, useState } from "react";
import { fetchAdminHealth } from "@/lib/adminApi";

export function useAdminDbHealth(pollMs = 30_000) {
  const [dbConnected, setDbConnected] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");

  const check = useCallback(async () => {
    setChecking(true);
    try {
      const result = await fetchAdminHealth();
      setDbConnected(result.dbConnected);
      setMessage(result.message || "");
    } catch (err) {
      setDbConnected(false);
      setMessage(err instanceof Error ? err.message : "Database check failed");
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    void check();
    if (!pollMs) return;
    const id = window.setInterval(() => void check(), pollMs);
    return () => window.clearInterval(id);
  }, [check, pollMs]);

  return { dbConnected, checking, message, retry: check };
}
