import { useState } from "react";
import { ChevronDown, Heart, Package, Settings, User, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  TOP_NAV,
  type TopNavItem,
  type NavGroup,
  type NavLeaf,
} from "@/config/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

const itemLinkClass =
  "block py-3 px-5 text-sm font-body text-[#F9F7F5]/85 hover:text-[#7D624D] hover:bg-[#3d2418] transition-colors duration-200 rounded-lg mx-2";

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
  <div className={cn(depth > 0 && "ml-2 border-l border-[#E8D5C4]/12")}>
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "flex items-center justify-between w-full py-3.5 pr-5 text-left font-body transition-colors duration-200 rounded-lg mx-2",
        depth === 0
          ? "text-[#F9F7F5] font-medium pl-5 hover:text-[#7D624D] hover:bg-[#3d2418]"
          : "text-[#F9F7F5]/80 text-sm pl-7 hover:text-[#7D624D] hover:bg-[#3d2418]",
      )}
      aria-expanded={open}
    >
      <span>{title}</span>
      <ChevronDown
        className={cn(
          "w-4 h-4 text-[#E8D5C4]/50 shrink-0 transition-transform duration-200",
          open && "rotate-180",
        )}
      />
    </button>
    <div
      className={cn(
        "overflow-hidden transition-all duration-200 ease-out",
        open ? "max-h-[2000px] opacity-100" : "max-h-0 opacity-0",
      )}
    >
      <div className="pb-2 pt-0.5 space-y-0.5">{children}</div>
    </div>
  </div>
);

const MobileLeaf = ({ link, onClose, depth }: { link: NavLeaf; onClose: () => void; depth: number }) => (
  <Link
    to={link.path}
    onClick={onClose}
    className={cn(
      itemLinkClass,
      depth === 0 ? "pl-9" : depth === 1 ? "pl-11" : "pl-12",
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
        className="block py-2.5 pl-11 pr-5 text-xs uppercase tracking-wider text-[#E8D5C4]/45 hover:text-[#7D624D] font-body mx-2 rounded-lg hover:bg-[#3d2418] transition-colors duration-200"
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
        <Link to="/" onClick={onClose} className={cn(itemLinkClass, "pl-9 text-[#E8D5C4]/55")}>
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
            className="block py-2.5 pl-9 pr-5 text-xs uppercase tracking-wider text-[#E8D5C4]/45 hover:text-[#7D624D] font-body mx-2 rounded-lg hover:bg-[#3d2418] transition-colors duration-200"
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
        className="flex items-center w-full py-3.5 px-5 text-[#F9F7F5] font-medium font-body mx-2 rounded-lg hover:text-[#7D624D] hover:bg-[#3d2418] transition-colors duration-200"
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
          className="block py-2.5 pl-9 pr-5 text-xs uppercase tracking-wider text-[#E8D5C4]/45 hover:text-[#7D624D] font-body mx-2 rounded-lg hover:bg-[#3d2418] transition-colors duration-200"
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

const MobileMenu = ({ open, onClose }: MobileMenuProps) => {
  const { isAuthenticated, openAuthModal } = useAuth();
  const { totalItemCount, setIsOpen: setWishlistOpen } = useWishlist();
  const navigate = useNavigate();

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-[60] bg-[#1a1010]/55 lg:hidden animate-in fade-in duration-150"
        onClick={onClose}
        aria-label="Close menu"
      />

      <div
        className={cn(
          "fixed top-0 right-0 z-[70] h-full w-[min(100%,340px)]",
          "nav-bar-solid border-l border-[#E8D5C4]/15",
          "shadow-[-8px_0_32px_rgba(26,14,8,0.45)]",
          "lg:hidden flex flex-col animate-slide-in-right",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8D5C4]/15">
          <span className="font-display text-lg font-bold text-[#F9F7F5] italic">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-[#F9F7F5]/90 hover:text-[#7D624D] hover:bg-[#3d2418] transition-colors duration-200"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-3">
          <nav className="space-y-1">
            {TOP_NAV.map((item) => (
              <div key={item.id} className="border-b border-[#E8D5C4]/10 last:border-0 pb-1">
                <MobileNavSection item={item} onClose={onClose} />
              </div>
            ))}
          </nav>

          <div className="mt-2 pt-4 mx-3 border-t border-[#E8D5C4]/15 space-y-0.5">
            <Link
              to="/home/new-arrivals"
              onClick={onClose}
              className={itemLinkClass}
            >
              New Arrivals
            </Link>
            <button
              type="button"
              onClick={() => {
                setWishlistOpen(true);
                onClose();
              }}
              className={cn(itemLinkClass, "flex items-center gap-2 w-[calc(100%-1rem)] text-left")}
            >
              <Heart className="w-4 h-4 shrink-0" />
              Wishlist
              {totalItemCount > 0 && (
                <span className="ml-auto bg-[#7D624D] text-[#F9F7F5] text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {totalItemCount}
                </span>
              )}
            </button>
            <Link to="/cart" onClick={onClose} className={itemLinkClass}>
              Cart
            </Link>
            <Link to="/profile" onClick={onClose} className={cn(itemLinkClass, "flex items-center gap-2")}>
              <User className="w-4 h-4 shrink-0" />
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
                  className={cn(itemLinkClass, "flex items-center gap-2 w-[calc(100%-1rem)] text-left")}
                >
                  <Package className="w-4 h-4 shrink-0" />
                  My Orders
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigate("/account?tab=profile");
                    onClose();
                  }}
                  className={cn(itemLinkClass, "flex items-center gap-2 w-[calc(100%-1rem)] text-left")}
                >
                  <Settings className="w-4 h-4 shrink-0" />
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
                  className={cn(itemLinkClass, "w-[calc(100%-1rem)] text-left font-medium text-[#F9F7F5]")}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    openAuthModal("signup");
                    onClose();
                  }}
                  className={cn(itemLinkClass, "w-[calc(100%-1rem)] text-left")}
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
