import { useMemo, useState } from "react";
import {
  descriptionNeedsExpand,
  parseProductDescription,
} from "@/lib/parseProductDescription";
import { cn } from "@/lib/utils";

interface ProductDescriptionBlockProps {
  description: string;
}

const ProductDescriptionBlock = ({ description }: ProductDescriptionBlockProps) => {
  const [expanded, setExpanded] = useState(false);
  const parsed = useMemo(() => parseProductDescription(description), [description]);
  const showToggle = descriptionNeedsExpand(description);

  const handleToggle = () => {
    setExpanded((prev) => !prev);
  };

  return (
    <div className="mb-8">
      <div
        className={cn(
          "relative overflow-hidden transition-[max-height] duration-300 ease-in-out",
          showToggle && !expanded && "max-h-[120px]",
          showToggle && expanded && "max-h-[700px] overflow-y-auto",
          !showToggle && "max-h-none",
        )}
      >
        {parsed ? (
          <div className="text-[15px] leading-8 font-body text-[#4A2511]/75 space-y-4">
            {parsed.intro && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b1a1a]/55 mb-1.5">
                  Description
                </p>
                <p className="leading-relaxed">{parsed.intro}</p>
              </div>
            )}

            {parsed.sections.map((section) => (
              <div key={section.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8b1a1a]/55 mb-2">
                  {section.title}
                </p>
                {section.items.length > 0 ? (
                  <ul className="space-y-1.5">
                    {section.items.map((item) => (
                      <li
                        key={`${section.title}-${item}`}
                        className="flex items-start gap-2.5"
                      >
                        <span className="mt-[0.65rem] w-1.5 h-1.5 shrink-0 rounded-full bg-[#8b1a1a]/70" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[15px] leading-8 font-body text-[#4A2511]/75 whitespace-pre-line">
            {description}
          </p>
        )}

        {showToggle && !expanded && (
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-background to-transparent"
            aria-hidden
          />
        )}
      </div>

      {showToggle && (
        <button
          type="button"
          onClick={handleToggle}
          className="mt-3 text-[#8b1a1a] font-body font-medium text-sm hover:text-[#6c1212] transition-colors"
        >
          {expanded ? "Read Less" : "Read More"}
        </button>
      )}
    </div>
  );
};

export default ProductDescriptionBlock;
