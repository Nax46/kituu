import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { TOP_NAV } from "@/config/navigation";
import MegaMenu from "./MegaMenu";

const DesktopMenu = () => {
  const location = useLocation();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const hoverBlockedUntil = useRef(0);

  const closeAllMenus = () => setOpenMenuId(null);

  const closeMenusAfterNav = () => {
    setOpenMenuId(null);
    hoverBlockedUntil.current = Date.now() + 500;
  };

  useEffect(() => {
    closeMenusAfterNav();
  }, [location.pathname]);

  const handleOpen = (menuId: string) => {
    if (Date.now() < hoverBlockedUntil.current) return;
    setOpenMenuId(menuId);
  };

  return (
    <nav
      className="hidden xl:flex items-center justify-center gap-1 min-w-0 overflow-visible"
      aria-label="Main navigation"
      onMouseLeave={closeAllMenus}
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

        return (
          <MegaMenu
            key={item.id}
            item={item}
            isActive={isActive || homeActive}
            isOpen={openMenuId === item.id}
            onOpen={() => handleOpen(item.id)}
            onClose={closeAllMenus}
            onNavigateClose={closeMenusAfterNav}
          />
        );
      })}
    </nav>
  );
};

export default DesktopMenu;
