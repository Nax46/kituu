import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { CATEGORY_GROUPS } from "@/config/navigation";

const CATEGORY_IMAGES: Record<string, string> = {
  "home-diy":
    "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80",
  temples:
    "https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=800&q=80",
  lamps:
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80",
  "home-decor":
    "https://images.unsplash.com/photo-1616486338812-3d58e0e9e0c3?auto=format&fit=crop&w=800&q=80",
  "office-decor":
    "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80",
  "personalized-gifts":
    "https://images.unsplash.com/photo-1518199266791-5375a575a556?auto=format&fit=crop&w=800&q=80",
};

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
          const image = CATEGORY_IMAGES[slug] ?? CATEGORY_IMAGES.temples;
          return (
            <Link
              key={cat.path}
              to={cat.path}
              className="premium-card-overlay group block min-h-[220px] sm:min-h-[260px]"
            >
              <img
                src={image}
                alt={cat.label}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/92 via-[#2a1810]/25 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-6">
                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white italic mb-1 leading-tight">
                      {cat.label}
                    </h3>
                    <p className="type-body text-white/80 text-sm line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                  <span className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-200">
                    <ArrowUpRight className="w-5 h-5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

export default CategoryCards;
