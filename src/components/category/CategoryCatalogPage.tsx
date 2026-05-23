import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Quote, Star } from "lucide-react";
import Breadcrumbs from "@/components/layout/Breadcrumbs";
import { usePageTitle } from "@/components/layout/usePageTitle";
import SectionHeader from "@/components/home/SectionHeader";
import ProductCard from "@/components/products/ProductCard";
import { getPageMeta } from "@/config/pageRegistry";
import { CATEGORY_GROUPS } from "@/config/navigation";
import {
  getCategoryPageConfig,
  getSubcategoryImage,
  isParentCategoryPath,
  isSubcategoryPath,
  type CategoryPageConfig,
} from "@/lib/categoryCatalogData";
import {
  getFeaturedForPath,
  getRecommendedForPath,
  getTrendingForPath,
} from "@/lib/categoryProducts";

interface CategoryCatalogPageProps {
  path: string;
}

const ProductGrid = ({
  products,
  columns = "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}: {
  products: ReturnType<typeof getFeaturedForPath>;
  columns?: string;
}) => (
  <div className={`grid ${columns} gap-3 sm:gap-4 md:gap-5`}>
    {products.map((product, index) => (
      <ProductCard key={product.id} product={product} index={index} />
    ))}
  </div>
);

const CategoryHero = ({ config }: { config: CategoryPageConfig }) => (
  <motion.section
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5 }}
    className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[240px] sm:min-h-[320px] mb-8 sm:mb-10"
  >
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover object-center"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/75 to-[#7D624D]/40" />
    <div className="relative z-10 px-5 sm:px-10 lg:px-12 py-8 sm:py-12 max-w-2xl">
      <p className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[#E8D5C4]/70 font-body mb-3">
        {config.hero.eyebrow ?? "Handcrafted Collection"}
      </p>
      <h1 className="font-display text-2xl sm:text-4xl md:text-5xl font-bold text-white italic mb-3 sm:mb-4 leading-tight">
        {config.hero.title}
      </h1>
      <p className="text-white/85 font-body text-sm sm:text-base leading-relaxed max-w-xl">
        {config.hero.description}
      </p>
      {config.subcategoryLabel && (
        <p className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/90 text-xs font-body tracking-wide">
          {config.categoryLabel} · {config.subcategoryLabel}
        </p>
      )}
    </div>
  </motion.section>
);

const SubcategoryCards = ({ parentPath }: { parentPath: string }) => {
  const group = CATEGORY_GROUPS.find((g) => g.path === parentPath);
  if (!group) return null;

  const parentSlug = parentPath.split("/").pop() ?? "";

  return (
    <section className="mb-8 sm:mb-10">
      <SectionHeader
        eyebrow="Explore Styles"
        title="Shop by Subcategory"
        subtitle={`Choose a ${group.label.toLowerCase()} style — each collection is crafted in our Bundi workshop.`}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {group.children.map((child, i) => {
          const slug = child.path.split("/").pop() ?? "";
          const image = getSubcategoryImage(parentSlug, slug);
          const description =
            child.description ??
            `Handcrafted ${child.label.toLowerCase()} — premium wood finishes and precision detailing.`;

          return (
            <motion.div
              key={child.path}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={child.path}
                className="group flex flex-col h-full rounded-2xl border border-[#7D624D]/10 bg-white overflow-hidden shadow-[0_8px_28px_rgba(125,98,77,0.08)] hover:shadow-[0_16px_44px_rgba(125,98,77,0.14)] hover:-translate-y-0.5 transition-all duration-400"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#F3EDE8]">
                  <img
                    src={image}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/75 via-[#2a1810]/15 to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 font-display text-lg font-bold text-white italic">
                    {child.label}
                  </span>
                </div>
                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  <p className="text-sm text-[#4A2511]/70 font-body leading-relaxed line-clamp-2 flex-1">
                    {description}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary font-body group-hover:gap-2.5 transition-all">
                    Explore collection
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};

const CustomerReviews = ({ config }: { config: CategoryPageConfig }) => (
  <section className="py-10 sm:py-12 rounded-2xl sm:rounded-3xl bg-[#F9F7F5]/60 px-4 sm:px-8 lg:px-10">
    <SectionHeader
      eyebrow="Trusted Across India"
      title="Customer Reviews"
      subtitle="Real stories from homes and offices that chose OnCanvas craftsmanship."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {config.reviews.map((t, i) => (
        <motion.div
          key={t.name}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="relative rounded-2xl border border-[#7D624D]/10 bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(125,98,77,0.06)]"
        >
          <Quote className="w-7 h-7 text-[#7D624D]/12 absolute top-5 right-5" />
          <div className="flex gap-0.5 mb-3">
            {Array.from({ length: t.rating }).map((_, j) => (
              <Star key={j} className="w-4 h-4 fill-amber-500 text-amber-500" />
            ))}
          </div>
          <p className="font-body text-[#4A2511]/80 text-sm leading-relaxed mb-5">{t.review}</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7D624D] to-[#4A2511] flex items-center justify-center text-white font-display text-xs font-bold">
              {t.initials}
            </div>
            <div>
              <p className="font-body font-semibold text-[#4A2511] text-sm">{t.name}</p>
              <p className="text-[11px] text-[#7D624D]/50 font-body">{t.location}</p>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  </section>
);

const PremiumCta = ({ config }: { config: CategoryPageConfig }) => (
  <motion.section
    initial={{ opacity: 0, scale: 0.98 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true }}
    className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[220px] sm:min-h-[240px] flex items-center mt-8 sm:mt-10"
  >
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover object-center"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#7D624D]/95 to-[#4A2511]/85" />
    <div className="relative z-10 px-6 sm:px-12 py-8 sm:py-10 max-w-2xl">
      <h2 className="font-display text-xl sm:text-3xl font-bold text-white italic mb-2 sm:mb-3">
        {config.cta.headline}
      </h2>
      <p className="text-white/85 font-body text-sm sm:text-base mb-5 sm:mb-6">{config.cta.subtext}</p>
      <Link
        to={config.cta.buttonPath}
        className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 bg-white text-[#7D624D] font-body font-semibold text-sm rounded-xl hover:bg-[#F9F7F5] transition-all hover:-translate-y-0.5 shadow-lg min-h-[44px]"
      >
        {config.cta.buttonLabel}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  </motion.section>
);

const CategoriesOverview = () => (
  <section className="mb-8 sm:mb-10">
    <SectionHeader
      eyebrow="Browse By Craft"
      title="Shop Categories"
      subtitle="Six curated families of premium wooden decor — each with dedicated subcollections."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {CATEGORY_GROUPS.map((group, i) => (
        <motion.div
          key={group.path}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
          className="rounded-2xl border border-[#7D624D]/10 bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(125,98,77,0.06)] hover:shadow-[0_16px_40px_rgba(125,98,77,0.1)] transition-shadow"
        >
          <Link to={group.path} className="block group">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#7D624D] italic mb-2 group-hover:text-[#6B5342] transition-colors">
              {group.label}
            </h3>
            {group.description && (
              <p className="text-sm text-[#4A2511]/65 font-body mb-4">{group.description}</p>
            )}
          </Link>
          <ul className="space-y-1.5">
            {group.children.map((child) => (
              <li key={child.path}>
                <Link
                  to={child.path}
                  className="text-sm font-body text-[#7D624D]/70 hover:text-[#7D624D] flex items-center gap-1.5 transition-colors py-0.5"
                >
                  <ArrowRight className="w-3 h-3 opacity-50 shrink-0" />
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  </section>
);

const ProductSections = ({
  path,
  featured,
  trending,
  recommended,
}: {
  path: string;
  featured: ReturnType<typeof getFeaturedForPath>;
  trending: ReturnType<typeof getTrendingForPath>;
  recommended: ReturnType<typeof getRecommendedForPath>;
}) => (
  <>
    {featured.length > 0 && (
      <section className="py-6 sm:py-8">
        <SectionHeader
          eyebrow="Curated Selection"
          title="Featured Products"
          subtitle={`${featured.length} handcrafted pieces — precision CNC detailing and premium wood finishes from Bundi.`}
        />
        <ProductGrid products={featured} />
      </section>
    )}

    {trending.length > 0 && (
      <section className="py-6 sm:py-8 border-t border-[#7D624D]/8">
        <SectionHeader
          eyebrow="Collector Favorites"
          title="Trending Products"
          subtitle="Pieces our customers are loving right now in this collection."
        />
        <ProductGrid products={trending} columns="grid-cols-2 lg:grid-cols-4" />
      </section>
    )}

    {recommended.length > 0 && (
      <section className="py-6 sm:py-8 border-t border-[#7D624D]/8">
        <SectionHeader
          eyebrow="Picked For You"
          title="Recommended Products"
          subtitle="Complementary designs that pair beautifully with this collection."
        />
        <ProductGrid products={recommended} columns="grid-cols-2 lg:grid-cols-4" />
      </section>
    )}
  </>
);

const CategoryCatalogPage = ({ path }: CategoryCatalogPageProps) => {
  const meta = getPageMeta(path);
  const config = getCategoryPageConfig(path);
  usePageTitle(meta.title);

  if (!config) return null;

  const isIndex = path === "/categories";
  const isParent = isParentCategoryPath(path);
  const isSubcategory = isSubcategoryPath(path);

  const featured = getFeaturedForPath(path, 12);
  const trending = getTrendingForPath(path, 4);
  const recommended = getRecommendedForPath(path, 4);

  return (
    <div className="w-full">
      <Breadcrumbs items={meta.breadcrumbs} />
      <CategoryHero config={config} />

      {isIndex && <CategoriesOverview />}

      {isParent && <SubcategoryCards parentPath={path} />}

      {(isParent || isSubcategory) && (
        <ProductSections
          path={path}
          featured={featured}
          trending={trending}
          recommended={recommended}
        />
      )}

      <CustomerReviews config={config} />
      <PremiumCta config={config} />
    </div>
  );
};

export default CategoryCatalogPage;
