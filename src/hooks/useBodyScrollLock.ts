import { useEffect } from "react";

let lockCount = 0;

function lockBodyScroll() {
  if (lockCount === 0) {
    document.body.style.overflow = "hidden";
    document.body.removeAttribute("data-scroll-locked");
  }
  lockCount += 1;
}

function unlockBodyScroll() {
  if (lockCount <= 0) return;
  lockCount -= 1;
  if (lockCount === 0) {
    document.body.style.overflow = "";
  }
}

/** Force-unlock after route changes or stuck overlays. */
export function resetBodyScrollLock() {
  lockCount = 0;
  if (typeof document !== "undefined") {
    document.body.style.overflow = "";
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
