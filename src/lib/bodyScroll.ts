import { resetBodyScrollLock } from "@/hooks/useBodyScrollLock";

/** Reset body scroll lock state after drawers/modals (call on route change). */
export function forceUnlockBodyScroll() {
  if (typeof document === "undefined") return;
  resetBodyScrollLock();
  document.body.style.pointerEvents = "";
  document.documentElement.style.pointerEvents = "";
  document.body.removeAttribute("data-scroll-locked");
}
