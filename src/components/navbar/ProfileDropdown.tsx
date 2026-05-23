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
  "cursor-pointer text-[#F9F7F5]/85 focus:bg-[#3d2418] focus:text-[#FFFCFA] rounded-lg transition-colors duration-200";

interface ProfileDropdownProps {
  className?: string;
}

const ProfileDropdown = ({ className }: ProfileDropdownProps) => {
  const { user, logout, isAuthenticated, openAuthModal } = useAuth();
  const navigate = useNavigate();

  const triggerClass = cn(
    "group flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-all duration-300",
    "text-[#F9F7F5]/88 hover:text-[#FFFCFA] hover:bg-[#3d2418]",
    "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D5C4]/25",
    className,
  );

  if (!isAuthenticated) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger className={triggerClass} aria-label="Account menu">
          <User className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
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
      <DropdownMenuTrigger
        className={cn(
          "group flex items-center gap-2 rounded-full transition-all duration-300",
          "text-[#F9F7F5]/88 hover:text-[#FFFCFA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8D5C4]/25",
          className,
        )}
      >
        <Avatar className="w-8 h-8 sm:w-9 sm:h-9 border border-[#E8D5C4]/25 transition-transform duration-300 group-hover:scale-105">
          <AvatarImage src={user?.profile?.avatar} />
          <AvatarFallback className="bg-[#4A2511] text-[#F9F7F5] text-xs">
            {user?.name?.substring(0, 2).toUpperCase() || "OC"}
          </AvatarFallback>
        </Avatar>
        <span className="hidden xl:inline font-medium max-w-[100px] truncate font-body text-sm text-[#F9F7F5]/90">
          {user?.name?.split(" ")[0]}
        </span>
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
