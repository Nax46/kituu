import { useLocation } from "react-router-dom";
import { TOP_NAV } from "@/config/navigation";
import MegaMenu from "./MegaMenu";

const DesktopMenu = () => {
  const location = useLocation();

  return (
    <nav
      className="hidden xl:flex items-center justify-center gap-0.5 flex-1 min-w-0 overflow-visible"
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

        if (item.id === "home") {
          return (
            <MegaMenu key={item.id} item={item} isActive={isActive || location.pathname.startsWith("/home")} />
          );
        }

        return <MegaMenu key={item.id} item={item} isActive={isActive} />;
      })}
    </nav>
  );
};

export default DesktopMenu;
