import { useEffect } from "react";

let lockCount = 0;

function lockBodyScroll() {
  if (lockCount === 0) {
    document.body.style.overflow = "hidden";
  }
  lockCount += 1;
}

function unlockBodyScroll() {
  if (lockCount <= 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = "auto";
  }
}

/** Locks page scroll while `isOpen` is true; safe with multiple overlays. */
export function useBodyScrollLock(isOpen: boolean) {
  useEffect(() => {
    if (!isOpen) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [isOpen]);
}
