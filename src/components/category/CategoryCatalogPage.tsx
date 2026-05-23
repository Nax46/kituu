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
  columns = "grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}: {
  products: ReturnType<typeof getFeaturedForPath>;
  columns?: string;
}) => (
  <div className={`grid ${columns} gap-4 sm:gap-6`}>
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
    className="relative rounded-3xl overflow-hidden min-h-[280px] sm:min-h-[360px] mb-12 sm:mb-16"
  >
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/75 to-[#7E1E1E]/40" />
    <div className="relative z-10 px-6 sm:px-12 py-10 sm:py-14 max-w-2xl">
      <p className="text-[10px] sm:text-xs tracking-[0.3em] uppercase text-[#E8D5C4]/70 font-body mb-3">
        {config.hero.eyebrow ?? "Handcrafted Collection"}
      </p>
      <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white italic mb-4 leading-tight">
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

const RelatedCollections = ({ config }: { config: CategoryPageConfig }) => (
  <section className="py-12 sm:py-16">
    <SectionHeader
      eyebrow="Curated For You"
      title="Related Collections"
      subtitle="Explore more handcrafted wooden collections that complement this category."
    />
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {config.relatedCollections.map((col, i) => (
        <motion.div
          key={col.path}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
        >
          <Link
            to={col.path}
            className="group block relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#7E1E1E]/10 shadow-[0_12px_40px_rgba(62,24,24,0.08)] hover:shadow-[0_20px_50px_rgba(62,24,24,0.14)] transition-shadow"
          >
            <img
              src={col.image}
              alt={col.label}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/90 via-[#2a1810]/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5">
              <h3 className="font-display text-lg font-bold text-white italic mb-1">{col.label}</h3>
              <p className="text-white/75 text-xs font-body line-clamp-2">{col.description}</p>
            </div>
          </Link>
        </motion.div>
      ))}
    </div>
  </section>
);

const CustomerReviews = ({ config }: { config: CategoryPageConfig }) => (
  <section className="py-12 sm:py-16 rounded-3xl bg-[#F9F7F5]/60 px-4 sm:px-8 -mx-4 sm:-mx-0 sm:px-10">
    <SectionHeader
      eyebrow="Trusted Across India"
      title="Customer Reviews"
      subtitle="Real stories from homes and offices that chose OnCanvas craftsmanship."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {config.reviews.map((t, i) => (
        <motion.div
          key={t.name}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.08 }}
          className="relative rounded-2xl border border-[#7E1E1E]/10 bg-white p-6 shadow-[0_12px_40px_rgba(62,24,24,0.06)]"
        >
          <Quote className="w-7 h-7 text-[#7E1E1E]/12 absolute top-5 right-5" />
          <div className="flex gap-1 mb-3">
            {Array.from({ length: t.rating }).map((_, j) => (
              <Star key={j} className="w-4 h-4 fill-amber-500 text-amber-500" />
            ))}
          </div>
          <p className="font-body text-[#4A2511]/80 text-sm leading-relaxed mb-5">{t.review}</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7E1E1E] to-[#4A2511] flex items-center justify-center text-white font-display text-xs font-bold">
              {t.initials}
            </div>
            <div>
              <p className="font-body font-semibold text-[#4A2511] text-sm">{t.name}</p>
              <p className="text-[11px] text-[#7E1E1E]/50 font-body">{t.location}</p>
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
    className="relative rounded-3xl overflow-hidden min-h-[240px] flex items-center my-12 sm:my-16"
  >
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#7E1E1E]/95 to-[#4A2511]/85" />
    <div className="relative z-10 px-8 sm:px-14 py-10 sm:py-12 max-w-2xl">
      <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-white italic mb-3">
        {config.cta.headline}
      </h2>
      <p className="text-white/85 font-body text-sm sm:text-base mb-6">{config.cta.subtext}</p>
      <Link
        to={config.cta.buttonPath}
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-[#7E1E1E] font-body font-semibold text-sm rounded-xl hover:bg-[#F9F7F5] transition-all hover:-translate-y-0.5 shadow-lg"
      >
        {config.cta.buttonLabel}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  </motion.section>
);

const CategoriesOverview = () => (
  <section className="mb-12">
    <SectionHeader
      eyebrow="Browse By Craft"
      title="Shop Categories"
      subtitle="Six curated families of premium wooden decor — each with dedicated subcollections."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
      {CATEGORY_GROUPS.map((group, i) => (
        <motion.div
          key={group.path}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06 }}
          className="rounded-2xl border border-[#7E1E1E]/10 bg-white p-6 shadow-[0_12px_40px_rgba(62,24,24,0.06)] hover:shadow-[0_20px_50px_rgba(62,24,24,0.1)] transition-shadow"
        >
          <Link to={group.path} className="block group">
            <h3 className="font-display text-xl font-bold text-[#7E1E1E] italic mb-2 group-hover:text-[#6a1a1a] transition-colors">
              {group.label}
            </h3>
            {group.description && (
              <p className="text-sm text-[#4A2511]/65 font-body mb-4">{group.description}</p>
            )}
          </Link>
          <ul className="space-y-2">
            {group.children.map((child) => (
              <li key={child.path}>
                <Link
                  to={child.path}
                  className="text-sm font-body text-[#7E1E1E]/70 hover:text-[#7E1E1E] flex items-center gap-1.5 transition-colors"
                >
                  <ArrowRight className="w-3 h-3 opacity-50" />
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

const CategoryCatalogPage = ({ path }: CategoryCatalogPageProps) => {
  const meta = getPageMeta(path);
  const config = getCategoryPageConfig(path);
  usePageTitle(meta.title);

  if (!config) return null;

  const featured = getFeaturedForPath(path, 12);
  const trending = getTrendingForPath(path, 4);
  const recommended = getRecommendedForPath(path, 4);
  const isIndex = path === "/categories";

  return (
    <div>
      <Breadcrumbs items={meta.breadcrumbs} />
      <CategoryHero config={config} />

      {isIndex && <CategoriesOverview />}

      <section className="py-8 sm:py-12">
        <SectionHeader
          eyebrow="Curated Selection"
          title="Featured Products"
          subtitle={`${featured.length} handcrafted pieces — precision CNC detailing, premium wood finishes, and workshop quality from Bundi.`}
        />
        <ProductGrid products={featured} />
      </section>

      {trending.length > 0 && (
        <section className="py-8 sm:py-12 border-t border-[#7E1E1E]/8">
          <SectionHeader
            eyebrow="Collector Favorites"
            title="Trending Products"
            subtitle="Pieces our customers are loving right now in this collection."
          />
          <ProductGrid products={trending} columns="grid-cols-2 lg:grid-cols-4" />
        </section>
      )}

      {recommended.length > 0 && (
        <section className="py-8 sm:py-12 border-t border-[#7E1E1E]/8">
          <SectionHeader
            eyebrow="Picked For You"
            title="Recommended Products"
            subtitle="Complementary designs that pair beautifully with this category."
          />
          <ProductGrid products={recommended} columns="grid-cols-2 lg:grid-cols-4" />
        </section>
      )}

      <RelatedCollections config={config} />
      <CustomerReviews config={config} />
      <PremiumCta config={config} />
    </div>
  );
};

export default CategoryCatalogPage;
