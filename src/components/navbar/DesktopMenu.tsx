import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { TOP_NAV } from "@/config/navigation";
import MegaMenuPanel from "./MegaMenuPanel";
import { cn } from "@/lib/utils";

const CLOSE_DELAY = 180;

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

  const toggleMenu = useCallback(
    (menuId: string) => {
      cancelClose();
      setOpenMenuId((prev) => (prev === menuId ? null : menuId));
    },
    [cancelClose],
  );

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
      className="relative hidden min-w-0 xl:block"
      onMouseLeave={scheduleClose}
    >
      <nav
        className="flex min-w-0 items-center justify-center gap-0 overflow-visible"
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
              className={cn("nav-link-premium whitespace-nowrap px-3 py-2", linkClass)}
              aria-haspopup="true"
              aria-expanded={openMenuId === item.id}
              onMouseEnter={() => openMenu(item.id)}
              onFocus={() => openMenu(item.id)}
              onClick={() => toggleMenu(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {hasActivePanel && activeItem && (
        <div
          className="absolute left-1/2 top-full z-[10000] w-screen max-w-[100vw] -translate-x-1/2"
          onMouseEnter={() => openMenu(activeItem.id)}
        >
          {/* Invisible bridge prevents accidental close when moving from nav item to panel */}
          <div className="h-2 w-full" aria-hidden />
          <div className="page-container">
            <div className="mega-menu-panel overflow-hidden shadow-lg animate-in fade-in-0 slide-in-from-top-1 duration-150">
              {activeItem.path && activeItem.variant !== "home" && (
                <div className="flex items-center border-b border-[#7E1E1E]/10 px-4 pb-0 pt-5 md:px-6 lg:px-8">
                  <Link
                    to={activeItem.path}
                    onClick={closeAllMenus}
                    className="py-2 font-body text-xs uppercase tracking-[0.2em] text-[#4A2511]/55 transition-colors hover:text-[#7E1E1E]"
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
