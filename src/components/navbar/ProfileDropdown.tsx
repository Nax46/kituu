import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  LogIn,
  LogOut,
  Package,
  Settings,
  User,
  UserPlus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const dropdownContentClass =
  "z-[10001] font-body nav-dropdown-panel rounded-xl p-1.5 border border-[#E8D5C4]/15 bg-[#2a1810] shadow-[0_12px_40px_rgba(26,14,8,0.4)]";

const dropdownItemClass =
  "cursor-pointer text-[#F5EDE4] focus:bg-[#3d2418] focus:text-[#E8D5C4] rounded-lg transition-colors duration-200 type-nav";

/** Inherits nav-icon-btn color (same as cart / wishlist) */
const navIconClass = "w-5 h-5 text-current transition-colors duration-200";

interface ProfileDropdownProps {
  className?: string;
}

const ProfileDropdown = ({ className }: ProfileDropdownProps) => {
  const { user, logout, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const iconButtonClass = cn("nav-icon-btn relative", className);

  if (!isAuthenticated) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className={iconButtonClass} aria-label="Account menu">
            <User className={navIconClass} strokeWidth={1.75} />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className={cn(dropdownContentClass, "w-52")}>
          <DropdownMenuLabel className="font-display text-[#E8D5C4] px-2 py-1.5">
            Welcome
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="bg-[#E8D5C4]/12" />
          <DropdownMenuItem className={dropdownItemClass} onClick={() => openAuthModal("login")}>
            <LogIn className="mr-2 h-4 w-4" />
            <span>Login</span>
          </DropdownMenuItem>
          <DropdownMenuItem className={dropdownItemClass} onClick={() => openAuthModal("signup")}>
            <UserPlus className="mr-2 h-4 w-4" />
            <span>Register</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            iconButtonClass,
            "!w-auto gap-2 px-1 sm:px-2",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7E1E1E]/25",
          )}
          aria-label="My account"
        >
          <Avatar className="w-8 h-8 sm:w-9 sm:h-9 border border-[#7E1E1E]/25 transition-transform duration-300 group-hover:scale-105">
            <AvatarImage src={user?.profile?.avatar} />
            <AvatarFallback className="bg-[#7E1E1E] text-[#FDF9F6] text-xs">
              {user?.name?.substring(0, 2).toUpperCase() || "OC"}
            </AvatarFallback>
          </Avatar>
          <span className="hidden xl:inline font-medium max-w-[100px] truncate font-body text-sm text-[#4A2511]">
            {user?.name?.split(" ")[0]}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={cn(dropdownContentClass, "w-56")}>
        <DropdownMenuLabel className="font-display font-semibold text-[#E8D5C4] px-2 py-1.5">
          My Account
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-[#E8D5C4]/12" />
        <DropdownMenuItem
          className={dropdownItemClass}
          onClick={() => navigate("/account?tab=orders")}
        >
          <Package className="mr-2 h-4 w-4" />
          <span>My Orders</span>
        </DropdownMenuItem>
        <DropdownMenuItem className={dropdownItemClass} onClick={() => navigate("/profile")}>
          <User className="mr-2 h-4 w-4" />
          <span>My Profile</span>
        </DropdownMenuItem>
        <DropdownMenuItem className={dropdownItemClass} onClick={() => navigate("/account")}>
          <Settings className="mr-2 h-4 w-4" />
          <span>Account Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-[#E8D5C4]/12" />
        <DropdownMenuItem
          className="cursor-pointer text-[#E8A8A8] focus:text-[#FFBCBC] focus:bg-[#4a2020] rounded-lg transition-colors duration-200"
          onClick={logout}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Logout</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default ProfileDropdown;
