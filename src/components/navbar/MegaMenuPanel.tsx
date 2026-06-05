import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { TopNavItem, NavGroup, NavLeaf } from "@/config/navigation";
import { cn } from "@/lib/utils";

const MegaLinkCard = ({
  link,
  compact,
  onNavigate,
}: {
  link: NavLeaf;
  compact?: boolean;
  onNavigate?: () => void;
}) => (
  <Link
    to={link.path}
    onClick={onNavigate}
    className={cn(
      "group block rounded-xl border border-[#7E1E1E]/10",
      "bg-white/60 p-3.5 sm:p-4 transition-all duration-300",
      "hover:border-[#7E1E1E]/25 hover:bg-white",
      "hover:shadow-[0_4px_20px_rgba(126,30,30,0.08)] hover:-translate-y-0.5",
    )}
  >
    <span className="flex items-center justify-between gap-2">
      <span
        className={cn(
          "font-body font-medium text-[#4A2511] group-hover:text-[#7E1E1E] transition-colors",
          compact ? "text-sm" : "text-sm sm:text-base",
        )}
      >
        {link.label}
      </span>
      <ArrowRight className="w-3.5 h-3.5 text-[#4A2511]/40 group-hover:text-[#7E1E1E] group-hover:translate-x-0.5 transition-all shrink-0" />
    </span>
    {link.description && !compact && (
      <p className="mt-1.5 text-[11px] text-[#4A2511]/55 font-body leading-snug line-clamp-2">
        {link.description}
      </p>
    )}
  </Link>
);

const CategoryColumn = ({
  group,
  onNavigate,
}: {
  group: NavGroup;
  onNavigate?: () => void;
}) => (
  <div className="min-w-0 py-1">
    <Link
      to={group.path}
      onClick={onNavigate}
      className="font-display text-base font-semibold text-[#7E1E1E] italic hover:text-[#5D1616] transition-colors mb-1.5 block"
    >
      {group.label}
    </Link>
    {group.description && (
      <p className="text-[10px] text-[#4A2511]/45 font-body mb-4 tracking-wide leading-relaxed">
        {group.description}
      </p>
    )}
    <ul className="space-y-1">
      {group.children.map((child) => (
        <li key={child.path}>
          <Link
            to={child.path}
            onClick={onNavigate}
            className="text-sm font-body text-[#4A2511]/75 hover:text-[#7E1E1E] hover:pl-1.5 transition-all duration-200 py-1.5 block rounded-md hover:bg-[#7E1E1E]/5"
          >
            {child.label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

const MegaMenuPanel = ({ item, onNavigate }: { item: TopNavItem; onNavigate?: () => void }) => {
  if (item.variant === "home" && item.homeLinks) {
    return (
      <div className="p-6 sm:p-8">
        <Link
          to="/"
          onClick={onNavigate}
          className="inline-flex items-center gap-2 text-xs font-body uppercase tracking-[0.2em] text-[#4A2511]/55 hover:text-[#8B4513] mb-5 transition-colors"
        >
          Visit Homepage <ArrowRight className="w-3.5 h-3.5" />
        </Link>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          {item.homeLinks.map((link) => (
            <MegaLinkCard key={link.path} link={link} onNavigate={onNavigate} />
          ))}
        </div>
      </div>
    );
  }

  if (item.variant === "columns" && item.groups) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-x-6 gap-y-8 p-6 sm:p-8 lg:p-10">
        {item.groups.map((group) => (
          <CategoryColumn key={group.path} group={group} onNavigate={onNavigate} />
        ))}
      </div>
    );
  }

  const links = item.links ?? [];
  const cols =
    item.variant === "grid" ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2";

  return (
    <div className={cn("grid gap-3 sm:gap-4 p-6 sm:p-8", cols)}>
      {links.map((link) => (
        <MegaLinkCard key={link.path} link={link} compact={item.variant === "links"} onNavigate={onNavigate} />
      ))}
    </div>
  );
};

export default MegaMenuPanel;
