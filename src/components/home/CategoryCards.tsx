import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_GROUPS } from "@/config/navigation";
import { CATEGORY_IMAGES, PLACEHOLDER_CATEGORY_IMAGE } from "@/lib/categoryImages";

const CategoryCards = () => (
  <section className="py-12 sm:py-16">
    <div className="page-container">
      <div className="text-center mb-8 sm:mb-10">
        <p className="type-eyebrow mb-2">Browse</p>
        <h2 className="type-section-title">Shop by Category</h2>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-5">
        {CATEGORY_GROUPS.map((cat) => {
          const slug = cat.path.replace("/categories/", "");
          const image = CATEGORY_IMAGES[slug] ?? PLACEHOLDER_CATEGORY_IMAGE;
          return (
            <Link
              key={cat.path}
              to={cat.path}
              className="group relative block aspect-square overflow-hidden rounded-[24px] sm:rounded-[28px]"
            >
              <img
                src={image}
                alt={cat.label}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_CATEGORY_IMAGE;
                }}
              />

              <div
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"
                aria-hidden
              />

              <div className="absolute bottom-3 left-3 right-12 z-10 sm:bottom-5 sm:left-5 sm:right-16 md:bottom-6 md:left-6 md:right-[4.5rem]">
                <h2 className="text-[15px] leading-tight sm:text-[22px] md:text-[24px] font-serif font-medium text-white tracking-tight drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                  {cat.label}
                </h2>
                {cat.description && (
                  <p className="mt-1 hidden text-[13px] leading-relaxed text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] font-body line-clamp-2 sm:mt-1.5 sm:block sm:text-[14px] md:text-[15px]">
                    {cat.description}
                  </p>
                )}
              </div>

              <div
                className="absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#A12A2A] text-white transition-all duration-300 group-hover:scale-110 sm:bottom-5 sm:right-5 sm:h-11 sm:w-11 md:bottom-6 md:right-6 md:h-12 md:w-12"
                aria-hidden
              >
                <ArrowUpRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default CategoryCards;
