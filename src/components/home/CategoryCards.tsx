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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {CATEGORY_GROUPS.map((cat) => {
          const slug = cat.path.replace("/categories/", "");
          const image = CATEGORY_IMAGES[slug] ?? PLACEHOLDER_CATEGORY_IMAGE;
          return (
            <Link
              key={cat.path}
              to={cat.path}
              className="group relative block overflow-hidden rounded-[24px] sm:rounded-[28px] h-[260px] sm:h-[400px]"
            >
              <img
                src={image}
                alt={cat.label}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={(e) => {
                  e.currentTarget.src = PLACEHOLDER_CATEGORY_IMAGE;
                }}
              />

              <div
                className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none"
                aria-hidden
              />

              <div className="absolute bottom-5 sm:bottom-7 left-5 sm:left-7 right-16 z-10">
                <h2 className="text-[22px] sm:text-[28px] font-serif font-medium text-white tracking-tight leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
                  {cat.label}
                </h2>
                {cat.description && (
                  <p className="mt-1.5 sm:mt-2 text-[13px] sm:text-[15px] text-white/90 leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)] font-body line-clamp-2">
                    {cat.description}
                  </p>
                )}
              </div>

              <div
                className="absolute bottom-5 sm:bottom-7 right-5 sm:right-7 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#A12A2A] text-white flex items-center justify-center z-10 transition-all duration-300 group-hover:scale-110"
                aria-hidden
              >
                <ArrowUpRight className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default CategoryCards;
