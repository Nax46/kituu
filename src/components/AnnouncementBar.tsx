import { useEffect, useRef, useState } from "react";

const BAR_HEIGHT = 40;
const TOP_REVEAL = 12;
const SCROLL_THRESHOLD = 3;

const AnnouncementBar = () => {
  const [visible, setVisible] = useState(true);
  const lastY = useRef(0);
  const visibleRef = useRef(true);
  const ticking = useRef(false);

  useEffect(() => {
    lastY.current = window.scrollY;

    const setBarVisible = (next: boolean) => {
      if (visibleRef.current === next) return;
      visibleRef.current = next;
      setVisible(next);
    };

    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;

      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;

        if (y <= TOP_REVEAL) {
          setBarVisible(true);
        } else if (delta >= SCROLL_THRESHOLD) {
          setBarVisible(false);
        } else if (delta <= -SCROLL_THRESHOLD) {
          setBarVisible(true);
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
      className="announcement-bar-solid overflow-hidden"
      style={{ height: visible ? BAR_HEIGHT : 0 }}
      aria-hidden={!visible}
    >
      <div className="h-10 flex items-center justify-center text-center text-sm font-body tracking-[0.12em] px-4 whitespace-nowrap">
        Crafted in Bundi, Delivered Across India
      </div>
    </div>
  );
};

export default AnnouncementBar;
