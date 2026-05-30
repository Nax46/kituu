import { Navigate, useLocation } from "react-router-dom";
import type React from "react";
import { isAdminAuthenticated } from "@/lib/adminAuth";

export default function RequireAdmin({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (!isAdminAuthenticated()) {
    return <Navigate to="/admin-login" replace state={{ from: location.pathname }} />;
  }
  return children;
}

