import { useEffect } from "react";

/** Lock document scroll on desktop dashboard layouts; content pane scrolls instead. */
export function useDashboardBodyScrollLock(active = true) {
  useEffect(() => {
    if (!active) return;

    const mq = window.matchMedia("(min-width: 1024px)");
    const apply = () => {
      const lock = mq.matches;
      document.documentElement.style.overflow = lock ? "hidden" : "";
      document.body.style.overflow = lock ? "hidden" : "";
    };

    apply();
    mq.addEventListener("change", apply);
    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      mq.removeEventListener("change", apply);
    };
  }, [active]);
}
