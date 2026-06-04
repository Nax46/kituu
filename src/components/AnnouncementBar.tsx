import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const SCROLL_THRESHOLD = 6;
const TOP_REVEAL = 12;

const AnnouncementBar = () => {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    lastY.current = window.scrollY;

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;

        if (y <= TOP_REVEAL) {
          setVisible(true);
        } else if (delta > SCROLL_THRESHOLD) {
          setVisible(false);
        } else if (delta < -SCROLL_THRESHOLD) {
          setVisible(true);
        }

        lastY.current = y;
        ticking.current = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "announcement-bar-solid overflow-hidden transition-[max-height,opacity] duration-300 ease-out",
        visible ? "max-h-24 opacity-100" : "max-h-0 opacity-0 pointer-events-none",
      )}
      aria-hidden={!visible}
    >
      <div className="text-center py-2.5 text-sm font-body tracking-[0.12em] px-4">
        Crafted in Bundi, Delivered Across India
      </div>
    </div>
  );
};

export default AnnouncementBar;
