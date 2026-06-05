import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { TOP_NAV } from "@/config/navigation";
import MegaMenuPanel from "./MegaMenuPanel";
import { cn } from "@/lib/utils";

const CLOSE_DELAY = 120;

const DesktopMenu = () => {
  const location = useLocation();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuZoneRef = useRef<HTMLDivElement>(null);

  const cancelClose = useCallback(() => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  }, []);

  const openMenu = useCallback(
    (menuId: string) => {
      cancelClose();
      setOpenMenuId(menuId);
    },
    [cancelClose],
  );

  const scheduleClose = useCallback(() => {
    cancelClose();
    closeTimer.current = setTimeout(() => setOpenMenuId(null), CLOSE_DELAY);
  }, [cancelClose]);

  const closeAllMenus = useCallback(() => {
    cancelClose();
    setOpenMenuId(null);
  }, [cancelClose]);

  useEffect(() => {
    closeAllMenus();
  }, [location.pathname, closeAllMenus]);

  useEffect(() => () => cancelClose(), [cancelClose]);

  const activeItem = TOP_NAV.find((item) => item.id === openMenuId);
  const hasActivePanel =
    activeItem &&
    (activeItem.variant === "home" ||
      (activeItem.groups && activeItem.groups.length > 0) ||
      (activeItem.links && activeItem.links.length > 0));

  return (
    <div
      ref={menuZoneRef}
      className="hidden xl:block relative min-w-0"
      onMouseLeave={scheduleClose}
    >
      <nav
        className="flex items-center justify-center gap-0 min-w-0 overflow-visible"
        aria-label="Main navigation"
      >
        {TOP_NAV.map((item) => {
          const isActive =
            item.path === "/"
              ? location.pathname === "/"
              : item.path
                ? location.pathname === item.path ||
                  location.pathname.startsWith(`${item.path}/`)
                : false;

          const homeActive = item.id === "home" && location.pathname.startsWith("/home");
          const hasPanel =
            item.variant === "home" ||
            (item.groups && item.groups.length > 0) ||
            (item.links && item.links.length > 0);

          const linkClass = cn(
            "nav-link-premium px-3 py-2",
            (openMenuId === item.id || isActive || homeActive) && "nav-link-active",
          );

          if (!hasPanel && item.path) {
            return (
              <Link key={item.id} to={item.path} className={linkClass}>
                {item.label}
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              className={cn(
                "nav-link-premium flex items-center gap-1 px-3 py-2 whitespace-nowrap",
                linkClass,
              )}
              aria-haspopup="true"
              aria-expanded={openMenuId === item.id}
              onMouseEnter={() => openMenu(item.id)}
              onFocus={() => openMenu(item.id)}
            >
              {item.label}
              <ChevronDown
                className={cn(
                  "w-3.5 h-3.5 opacity-60 transition-transform duration-200",
                  openMenuId === item.id && "rotate-180",
                )}
              />
            </button>
          );
        })}
      </nav>

      {hasActivePanel && activeItem && (
        <div
          className="absolute left-1/2 -translate-x-1/2 top-full w-screen max-w-[100vw] z-[10000] pt-0"
          onMouseEnter={() => openMenu(activeItem.id)}
        >
          <div className="page-container">
            <div className="mega-menu-panel overflow-hidden shadow-lg">
              {activeItem.path && activeItem.variant !== "home" && (
                <div className="px-4 md:px-6 lg:px-8 pt-5 pb-0 flex items-center border-b border-[#7E1E1E]/10">
                  <Link
                    to={activeItem.path}
                    onClick={closeAllMenus}
                    className="text-xs font-body uppercase tracking-[0.2em] text-[#4A2511]/55 hover:text-[#7E1E1E] transition-colors py-2"
                  >
                    View all {activeItem.label}
                  </Link>
                </div>
              )}
              <MegaMenuPanel item={activeItem} onNavigate={closeAllMenus} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DesktopMenu;
