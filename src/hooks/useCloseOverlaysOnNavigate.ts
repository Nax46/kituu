import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { useQuickView } from "@/context/QuickViewContext";
import { forceUnlockBodyScroll } from "@/lib/bodyScroll";

/** Close drawers/modals and restore body scroll when the route changes. */
export function useCloseOverlaysOnNavigate() {
  const { pathname } = useLocation();
  const { setIsOpen: setCartOpen } = useCart();
  const { setIsOpen: setWishlistOpen } = useWishlist();
  const { setIsAuthModalOpen } = useAuth();
  const { resetQuickView } = useQuickView();

  useEffect(() => {
    setCartOpen(false);
    setWishlistOpen(false);
    setIsAuthModalOpen(false);
    resetQuickView();
    forceUnlockBodyScroll();
  }, [pathname, setCartOpen, setWishlistOpen, setIsAuthModalOpen, resetQuickView]);
}
