import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useCloseOverlaysOnNavigate } from "@/hooks/useCloseOverlaysOnNavigate";

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useCloseOverlaysOnNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export default ScrollToTop;
