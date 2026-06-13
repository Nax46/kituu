import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Heart, Package, Search, Settings, ShoppingBag, User, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  TOP_NAV,
  type TopNavItem,
  type NavGroup,
  type NavLeaf,
} from "@/config/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  onOpenSearch?: () => void;
}

const itemLinkClass =
  "block py-3 px-4 text-sm font-body text-[#4A2511] hover:text-[#8b1a1a] hover:bg-[#8b1a1a]/8 transition-colors duration-200 rounded-lg";

const AccordionSection = ({
  title,
  open,
  onToggle,
  children,
  depth = 0,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  depth?: number;
}) => (
  <div className={cn(depth > 0 && "ml-2 border-l border-[#8b1a1a]/15")}>
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "flex items-center justify-between w-full py-3 pr-4 text-left font-body transition-colors duration-200 rounded-lg",
        depth === 0
          ? "text-[#4A2511] font-semibold pl-4 hover:text-[#8b1a1a] hover:bg-[#8b1a1a]/8"
          : "text-[#4A2511]/90 text-sm pl-6 hover:text-[#8b1a1a] hover:bg-[#8b1a1a]/8",
      )}
      aria-expanded={open}
    >
      <span>{title}</span>
      <ChevronDown
        className={cn(
          "w-4 h-4 text-[#8b1a1a]/55 shrink-0 transition-transform duration-200",
          open && "rotate-180",
        )}
      />
    </button>
    <div
      className={cn(
        "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="overflow-hidden">
        <div className="pb-2 pt-0.5 space-y-0.5">{children}</div>
      </div>
    </div>
  </div>
);

const MobileLeaf = ({ link, onClose, depth }: { link: NavLeaf; onClose: () => void; depth: number }) => (
  <Link
    to={link.path}
    onClick={onClose}
    className={cn(
      itemLinkClass,
      depth === 0 ? "pl-8" : depth === 1 ? "pl-10" : "pl-11",
    )}
  >
    {link.label}
  </Link>
);

const MobileCategoryGroup = ({
  group,
  onClose,
}: {
  group: NavGroup;
  onClose: () => void;
}) => {
  const [open, setOpen] = useState(false);
  return (
    <AccordionSection title={group.label} open={open} onToggle={() => setOpen((v) => !v)} depth={1}>
      <Link
        to={group.path}
        onClick={onClose}
        className="block py-2.5 pl-10 pr-4 text-xs uppercase tracking-wider text-[#8b1a1a] font-medium font-body rounded-lg hover:bg-[#8b1a1a]/8 transition-colors duration-200"
      >
        View all {group.label}
      </Link>
      {group.children.map((child) => (
        <MobileLeaf key={child.path} link={child} onClose={onClose} depth={2} />
      ))}
    </AccordionSection>
  );
};

const MobileNavSection = ({ item, onClose }: { item: TopNavItem; onClose: () => void }) => {
  const [open, setOpen] = useState(false);

  if (item.id === "home" && item.homeLinks) {
    return (
      <AccordionSection title={item.label} open={open} onToggle={() => setOpen((v) => !v)}>
        <Link to="/" onClick={onClose} className={cn(itemLinkClass, "pl-8 text-[#4A2511]/80")}>
          Homepage
        </Link>
        {item.homeLinks.map((link) => (
          <MobileLeaf key={link.path} link={link} onClose={onClose} depth={0} />
        ))}
      </AccordionSection>
    );
  }

  if (item.variant === "columns" && item.groups) {
    return (
      <AccordionSection title={item.label} open={open} onToggle={() => setOpen((v) => !v)}>
        {item.path && (
          <Link
            to={item.path}
            onClick={onClose}
            className="block py-2.5 pl-8 pr-4 text-xs uppercase tracking-wider text-[#8b1a1a] font-medium font-body rounded-lg hover:bg-[#8b1a1a]/8 transition-colors duration-200"
          >
            All Categories
          </Link>
        )}
        {item.groups.map((group) => (
          <MobileCategoryGroup key={group.path} group={group} onClose={onClose} />
        ))}
      </AccordionSection>
    );
  }

  const links = item.links ?? item.homeLinks ?? [];
  if (links.length === 0 && item.path) {
    return (
      <Link
        to={item.path}
        onClick={onClose}
        className={cn(itemLinkClass, "font-semibold")}
      >
        {item.label}
      </Link>
    );
  }

  return (
    <AccordionSection title={item.label} open={open} onToggle={() => setOpen((v) => !v)}>
      {item.path && item.id !== "blog" && (
        <Link
          to={item.path}
          onClick={onClose}
          className="block py-2.5 pl-8 pr-4 text-xs uppercase tracking-wider text-[#8b1a1a] font-medium font-body rounded-lg hover:bg-[#8b1a1a]/8 transition-colors duration-200"
        >
          View all
        </Link>
      )}
      {links.map((link) => (
        <MobileLeaf key={link.path} link={link} onClose={onClose} depth={0} />
      ))}
    </AccordionSection>
  );
};

const MobileMenu = ({ open, onClose, onOpenSearch }: MobileMenuProps) => {
  const { isAuthenticated, openAuthModal } = useAuth();
  const { count: cartCount, setIsOpen: setCartOpen } = useCart();
  const { totalItemCount, setIsOpen: setWishlistOpen } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  useBodyScrollLock(open);

  useEffect(() => {
    onClose();
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10050] xl:hidden" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-[#1a1010]/50 backdrop-blur-sm animate-in fade-in duration-150"
        onClick={onClose}
        aria-label="Close menu"
      />

      <div
        className={cn(
          "absolute top-0 right-0 flex h-[100dvh] w-[min(100%,min(340px,100vw))] flex-col",
          "bg-[#FDF9F6] border-l border-[#8b1a1a]/12",
          "shadow-[-12px_0_40px_rgba(26,14,8,0.15)]",
          "animate-slide-in-right",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#8b1a1a]/12 shrink-0 safe-area-top">
          <span className="font-display text-lg font-bold text-[#8b1a1a] italic">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="nav-icon-btn !w-10 !h-10"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain py-2 px-2">
          {onOpenSearch && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenSearch();
              }}
              className={cn(itemLinkClass, "flex items-center gap-2.5 w-full text-left font-medium mb-1")}
            >
              <Search className="w-4 h-4 shrink-0 text-[#8b1a1a]" />
              Search products
            </button>
          )}

          <div className="grid grid-cols-2 gap-2 mb-3 px-1">
            <button
              type="button"
              onClick={() => {
                setWishlistOpen(true);
                onClose();
              }}
              className={cn(
                itemLinkClass,
                "flex items-center justify-center gap-2 py-3.5 font-semibold border border-[#8b1a1a]/15 bg-white/60",
              )}
            >
              <Heart className="w-4 h-4 shrink-0 text-[#8b1a1a]" />
              Wishlist
              {totalItemCount > 0 && (
                <span className="bg-[#8b1a1a] text-[#FDF9F6] text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                  {totalItemCount > 99 ? "99+" : totalItemCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setCartOpen(true);
                onClose();
              }}
              className={cn(
                itemLinkClass,
                "flex items-center justify-center gap-2 py-3.5 font-semibold border border-[#8b1a1a]/15 bg-white/60",
              )}
            >
              <ShoppingBag className="w-4 h-4 shrink-0 text-[#8b1a1a]" />
              Cart
              {cartCount > 0 && (
                <span className="bg-[#8b1a1a] text-[#FDF9F6] text-[10px] font-bold font-numeric min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>
          </div>

          <nav className="space-y-0.5">
            {TOP_NAV.map((item) => (
              <div key={item.id} className="border-b border-[#8b1a1a]/10 last:border-0 pb-1">
                <MobileNavSection item={item} onClose={onClose} />
              </div>
            ))}
          </nav>

          <div className="mt-3 pt-3 px-1 border-t border-[#8b1a1a]/12 space-y-0.5">
            <Link to="/home/new-arrivals" onClick={onClose} className={itemLinkClass}>
              New Arrivals
            </Link>
            <Link to="/profile" onClick={onClose} className={cn(itemLinkClass, "flex items-center gap-2")}>
              <User className="w-4 h-4 shrink-0 text-[#8b1a1a]" />
              Profile
            </Link>
            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/account?tab=orders");
                    onClose();
                  }}
                  className={cn(itemLinkClass, "flex items-center gap-2 w-full text-left")}
                >
                  <Package className="w-4 h-4 shrink-0 text-[#8b1a1a]" />
                  My Orders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/account?tab=profile");
                    onClose();
                  }}
                  className={cn(itemLinkClass, "flex items-center gap-2 w-full text-left")}
                >
                  <Settings className="w-4 h-4 shrink-0 text-[#8b1a1a]" />
                  Settings
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("login");
                    onClose();
                  }}
                  className={cn(itemLinkClass, "w-full text-left font-semibold")}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("signup");
                    onClose();
                  }}
                  className={cn(itemLinkClass, "w-full text-left")}
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default MobileMenu;
