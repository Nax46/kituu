import { useEffect, useRef, useState } from "react";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import DesktopMenu from "./DesktopMenu";
import MobileMenu from "./MobileMenu";
import ProfileDropdown from "./ProfileDropdown";
import NotificationDropdown from "./NotificationDropdown";
import SearchOverlay from "./SearchOverlay";
import { cn } from "@/lib/utils";

const Navbar = () => {
  const { count, setIsOpen: setCartOpen } = useCart();
  const { totalItemCount, setIsOpen: setWishlistOpen } = useWishlist();
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    searchOpen && setSearchOpen(false);
  }, [location.pathname, location.search]);

  /* Shadow only on scroll, background never changes */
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

  const openSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen(true);
  };

  const toggleMobileMenu = () => {
    setSearchOpen(false);
    setMobileMenuOpen((isOpen) => !isOpen);
  };

  const goHome = () => {
    if (location.pathname === "/") {
      window.scrollTo(0, 0);
    } else {
      navigate("/");
    }
  };

  return (
    <>
      <header
        ref={navRef}
        className={cn(
          "w-full nav-bar-solid overflow-visible transition-shadow duration-300 ease-out",
          scrolled
            ? "shadow-[0_8px_32px_rgba(26,14,8,0.38)]"
            : "shadow-[0_4px_20px_rgba(26,14,8,0.22)]",
        )}
      >
        <div className="page-container overflow-visible">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4 xl:gap-8 h-14 sm:h-[4.25rem] min-w-0 overflow-visible">
            {/* Logo and HTML Text Section */}
            <button
              type="button"
              onClick={goHome}
              className="flex items-center gap-2 sm:gap-4 shrink min-w-0 group text-left pl-1 sm:pl-2 justify-self-start"
              aria-label="OnCanvas home"
            >
              {/* Scaled Up Logo with Increased Downward Shift for Crafting Text Alignment */}
              <img
                src="/ON CANVAS FULL Logo - Copy.png"
                alt="OnCanvas Logo"
                className="h-12 sm:h-16 w-auto object-contain shrink-0 mix-blend-multiply scale-[2.5] sm:scale-[3.2] origin-center mr-1 sm:mr-3 translate-y-[10px] sm:translate-y-[16px]"
              />
              
              {/* Premium HTML Text */}
              <div className="flex flex-col min-w-0 justify-center">
                <div className="flex items-baseline gap-1">
                  <span className="text-base sm:text-2xl font-display font-bold not-italic leading-none text-[#7E1E1E] group-hover:text-[#5D1616] transition-colors duration-200 truncate">
                    OnCanvas
                  </span>
                  <span className="font-body text-[10px] hidden xl:inline text-[#4A2511]/60">
                    by
                  </span>
                  <span className="text-[10px] sm:text-sm font-body font-semibold tracking-wide hidden xl:inline text-[#4A2511]">
                    Aryans Art
                  </span>
                </div>
                <p className="hidden md:block text-[10px] tracking-widest font-body uppercase text-[#4A2511]/45 mt-0.5">
                  Crafting memories with precision
                </p>
              </div>
            </button>

            <div className="justify-self-center min-w-0">
              <DesktopMenu />
            </div>

            <div className="flex items-center gap-0 sm:gap-0.5 shrink-0 justify-self-end">
              <button
                type="button"
                onClick={openSearch}
                className="nav-icon-btn hidden sm:flex"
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
                  <span className="nav-badge">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </button>

              <NotificationDropdown />

              <ProfileDropdown />

              <button
                type="button"
                onClick={toggleMobileMenu}
                className="xl:hidden nav-icon-btn nav-icon-btn--menu"
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        onOpenSearch={openSearch}
      />
    </>
  );
};

export default Navbar;