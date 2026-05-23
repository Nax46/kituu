import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import DesktopMenu from "./DesktopMenu";
import MobileMenu from "./MobileMenu";
import ProfileDropdown from "./ProfileDropdown";
import SearchOverlay from "./SearchOverlay";
import { cn } from "@/lib/utils";

const Navbar = () => {
  const { count, setIsOpen: setCartOpen } = useCart();
  const { totalItemCount, setIsOpen: setWishlistOpen } = useWishlist();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const navRef = useRef<HTMLElement>(null);

  /* Shadow only on scroll — background never changes */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const setNavHeight = () => {
      if (navRef.current) {
        document.documentElement.style.setProperty(
          "--nav-height",
          `${navRef.current.offsetHeight}px`,
        );
      }
    };
    setNavHeight();
    window.addEventListener("resize", setNavHeight);
    return () => window.removeEventListener("resize", setNavHeight);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        ref={navRef}
        className={cn(
          "w-full nav-bar-solid transition-shadow duration-300 ease-out",
          scrolled
            ? "shadow-[0_8px_32px_rgba(26,14,8,0.38)]"
            : "shadow-[0_4px_20px_rgba(26,14,8,0.22)]",
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 sm:h-[4.25rem]">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="flex items-center gap-2 sm:gap-3 shrink-0 group text-left"
              aria-label="OnCanvas home"
            >
              <img
                src="/ON_CANVAS_Logo-removebg-preview.png"
                alt=""
                className="h-10 sm:h-11 w-auto object-contain brightness-110"
              />
              <div className="flex flex-col min-w-0">
                <div className="flex items-baseline gap-1.5">
                  <span className="text-lg sm:text-2xl font-display font-bold italic leading-none text-[#F9F7F5] group-hover:text-[#E8D5C4] transition-colors duration-300">
                    OnCanvas
                  </span>
                  <span className="font-body text-[10px] hidden xl:inline text-[#E8D5C4]/50">
                    by
                  </span>
                  <span className="text-[10px] sm:text-sm font-body font-semibold tracking-wide hidden xl:inline text-[#E8D5C4]/75">
                    Aryans Art
                  </span>
                </div>
                <p className="hidden md:block text-[10px] tracking-[0.2em] font-body uppercase text-[#E8D5C4]/45">
                  Crafting memories with precision
                </p>
              </div>
            </button>

            <DesktopMenu />

            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="nav-icon-btn"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setWishlistOpen(true)}
                className="nav-icon-btn relative"
                aria-label="Wishlist"
              >
                <Heart className="w-5 h-5" />
                {totalItemCount > 0 && (
                  <span className="nav-badge animate-in zoom-in duration-200">
                    {totalItemCount > 99 ? "99+" : totalItemCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="nav-icon-btn relative"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {count > 0 && (
                  <span className="nav-badge bg-[#C9A87C] text-[#2a1810]">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </button>

              <ProfileDropdown />

              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden nav-icon-btn ml-0.5"
                aria-label="Open menu"
                aria-expanded={mobileMenuOpen}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
};

export default Navbar;
