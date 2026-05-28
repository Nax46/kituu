import React, { createContext, useContext, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const QUICK_VIEW_PARAM = "qv";

interface QuickViewContextType {
  productId: string | null;
  openQuickView: (productId: string) => void;
  closeQuickView: () => void;
  resetQuickView: () => void;
}

const QuickViewContext = createContext<QuickViewContextType | null>(null);

export const useQuickView = () => {
  const ctx = useContext(QuickViewContext);
  if (!ctx) throw new Error("useQuickView must be used within QuickViewProvider");
  return ctx;
};

export const QuickViewProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const productId = searchParams.get(QUICK_VIEW_PARAM);

  const openQuickView = useCallback(
    (id: string) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set(QUICK_VIEW_PARAM, id);
          return next;
        },
        { replace: searchParams.has(QUICK_VIEW_PARAM) },
      );
    },
    [searchParams, setSearchParams],
  );

  const closeQuickView = useCallback(() => {
    if (!searchParams.get(QUICK_VIEW_PARAM)) return;
    navigate(-1);
  }, [searchParams, navigate]);

  const resetQuickView = useCallback(() => {
    if (!searchParams.get(QUICK_VIEW_PARAM)) return;
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete(QUICK_VIEW_PARAM);
        return next;
      },
      { replace: true },
    );
  }, [searchParams, setSearchParams]);

  return (
    <QuickViewContext.Provider value={{ productId, openQuickView, closeQuickView, resetQuickView }}>
      {children}
    </QuickViewContext.Provider>
  );
};
