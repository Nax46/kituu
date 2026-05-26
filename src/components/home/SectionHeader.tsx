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
  <div className="flex flex-col items-center justify-center text-center mb-8 sm:mb-10 max-w-2xl mx-auto">
    <div>
      <p className="type-eyebrow mb-2 text-center">{eyebrow}</p>
      <h2 className="type-section-title text-center">{title}</h2>
      {subtitle && <p className="type-body mt-2 max-w-xl text-center">{subtitle}</p>}
    </div>
    {href && (
      <Link
        to={href}
        className="type-btn inline-flex items-center justify-center gap-2 text-primary hover:gap-3 transition-all group mt-3.5"
      >
        {linkLabel}
        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </Link>
    )}
  </div>
);

export default SectionHeader;
