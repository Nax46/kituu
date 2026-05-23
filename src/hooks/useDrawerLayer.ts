import { useEffect } from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";

/** Body scroll lock + ESC to close for cart/wishlist drawers */
export function useDrawerLayer(isOpen: boolean, onClose: () => void) {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);
}
