import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  href?: string;
  linkLabel?: string;
}

const SectionHeader = ({ eyebrow, title, subtitle, href, linkLabel = "View all" }: SectionHeaderProps) => (
  <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
    <div>
      <p className="type-eyebrow mb-2">{eyebrow}</p>
      <h2 className="type-section-title">{title}</h2>
      {subtitle && <p className="type-body mt-2 max-w-lg">{subtitle}</p>}
    </div>
    {href && (
      <Link
        to={href}
        className="type-btn inline-flex items-center gap-2 text-primary hover:gap-3 transition-all group"
      >
        {linkLabel}
        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    )}
  </div>
);

export default SectionHeader;
