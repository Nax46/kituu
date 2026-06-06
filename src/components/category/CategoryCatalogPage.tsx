import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Package, Quote, Star } from "lucide-react";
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
import { PLACEHOLDER_CATEGORY_IMAGE } from "@/lib/categoryImages";
import {
  getFeaturedForPath,
  getRecommendedForPath,
  getTrendingForPath,
} from "@/lib/categoryProducts";
import PaintingArtistSpotlight from "@/components/category/PaintingArtistSpotlight";
import { PAINTINGS_PARENT_PATH } from "@/lib/paintingArtistSpotlight";

interface CategoryCatalogPageProps {
  path: string;
}

const isValidProduct = (product: ReturnType<typeof getFeaturedForPath>[number]) =>
  Boolean(product?.id && product?.name);

const ProductGrid = ({
  products,
  columns = "grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
}: {
  products: ReturnType<typeof getFeaturedForPath>;
  columns?: string;
}) => {
  const safe = products.filter(isValidProduct);
  if (safe.length === 0) return null;

  return (
    <div className={`grid ${columns} gap-2.5 sm:gap-4 md:gap-5`}>
      {safe.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};

const EmptyProductsState = ({ label }: { label: string }) => (
  <section className="py-12 sm:py-16 text-center rounded-2xl border border-dashed border-[#8b1a1a]/15 bg-[#F9F7F5]/40">
    <div className="w-16 h-16 rounded-full bg-[#8b1a1a]/8 flex items-center justify-center mx-auto mb-4">
      <Package className="w-7 h-7 text-[#8b1a1a]/35" />
    </div>
    <p className="font-display text-xl text-[#4A2511] mb-2">No products found</p>
    <p className="font-body text-sm text-[#4A2511]/60 mb-6 max-w-md mx-auto">
      We could not find items in {label} right now. Browse other collections or check back soon.
    </p>
    <Link
      to="/categories"
      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#8b1a1a] text-white font-body text-sm font-semibold hover:bg-[#6c1212]"
    >
      Browse Categories
      <ArrowRight className="w-4 h-4" />
    </Link>
  </section>
);

const CategoryHero = ({ config }: { config: CategoryPageConfig }) => (
  <motion.section
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.25 }}
    className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[240px] sm:min-h-[320px] mb-8 sm:mb-10"
  >
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover object-center"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#2a1810]/95 via-[#4a2511]/75 to-[#8b1a1a]/40" />
    <div className="relative z-10 px-4 md:px-6 lg:px-8 py-8 sm:py-12 max-w-2xl mx-auto text-center flex flex-col items-center">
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
        subtitle={`Choose a ${group.label.toLowerCase()} style, each collection is crafted in our Bundi workshop.`}
      />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {group.children.map((child) => {
          const slug = child.path.split("/").pop() ?? "";
          const image = getSubcategoryImage(parentSlug, slug);
          const description =
            child.description ??
            `Handcrafted ${child.label.toLowerCase()}, premium wood finishes and precision detailing.`;

          return (
            <div key={child.path}>
              <Link
                to={child.path}
                className="premium-card group flex flex-col h-full overflow-hidden"
              >
                <div className="premium-card-media aspect-[16/10]">
                  <img
                    src={image}
                    alt={child.label}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = PLACEHOLDER_CATEGORY_IMAGE;
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/75 via-[#2a1810]/15 to-transparent" />
                  <span className="absolute bottom-3 left-3 right-3 font-display text-lg font-bold text-white italic z-10">
                    {child.label}
                  </span>
                </div>
                <div className="premium-card-body">
                  <p className="type-body text-sm line-clamp-2 flex-1">{description}</p>
                  <span className="type-btn inline-flex items-center gap-1.5 text-xs text-primary mt-4 group-hover:gap-2 transition-all">
                    Explore collection
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
};

const CustomerReviews = ({ config }: { config: CategoryPageConfig }) => (
  <section className="py-10 sm:py-12 rounded-2xl sm:rounded-3xl bg-[#F9F7F5]/60 px-4 md:px-6 lg:px-8">
    <SectionHeader
      eyebrow="Trusted Across India"
      title="Customer Reviews"
      subtitle="Real stories from homes and offices that chose OnCanvas craftsmanship."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
      {config.reviews.map((t) => (
        <div
          key={t.name}
          className="relative rounded-2xl border border-[#8b1a1a]/10 bg-white p-5 sm:p-6 shadow-[0_8px_28px_rgba(139,26,26,0.06)]"
        >
          <Quote className="w-7 h-7 text-[#8b1a1a]/12 absolute top-5 right-5" />
          <div className="flex gap-0.5 mb-3">
            {Array.from({ length: t.rating }).map((_, j) => (
              <Star key={j} className="w-4 h-4 fill-amber-500 text-amber-500" />
            ))}
          </div>
          <p className="font-body text-[#4A2511]/80 text-sm leading-relaxed mb-5">{t.review}</p>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8b1a1a] to-[#4A2511] flex items-center justify-center text-white font-display text-xs font-bold">
              {t.initials}
            </div>
            <div>
              <p className="font-body font-semibold text-[#4A2511] text-sm">{t.name}</p>
              <p className="text-[11px] text-[#8b1a1a]/50 font-body">{t.location}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  </section>
);

const PremiumCta = ({ config }: { config: CategoryPageConfig }) => (
  <section className="relative rounded-2xl sm:rounded-3xl overflow-hidden min-h-[220px] sm:min-h-[240px] flex items-center mt-8 sm:mt-10">
    <img
      src={config.hero.bannerImage}
      alt=""
      className="absolute inset-0 w-full h-full object-cover object-center"
    />
    <div className="absolute inset-0 bg-gradient-to-r from-[#8b1a1a]/95 to-[#4A2511]/85" />
    <div className="relative z-10 px-4 md:px-6 lg:px-8 py-8 sm:py-10 max-w-2xl">
      <h2 className="font-display text-xl sm:text-3xl font-bold text-white italic mb-2 sm:mb-3">
        {config.cta.headline}
      </h2>
      <p className="text-white/85 font-body text-sm sm:text-base mb-5 sm:mb-6">{config.cta.subtext}</p>
      <Link
        to={config.cta.buttonPath}
        className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 bg-white text-[#8b1a1a] font-body font-semibold text-sm rounded-xl hover:bg-[#F9F7F5] transition-all hover:-translate-y-0.5 shadow-lg min-h-[44px]"
      >
        {config.cta.buttonLabel}
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  </section>
);

const CategoriesOverview = () => (
  <section className="mb-8 sm:mb-10">
    <SectionHeader
      eyebrow="Browse By Craft"
      title="Shop Categories"
      subtitle="Six curated families of premium wooden decor, each with dedicated subcollections."
    />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
      {CATEGORY_GROUPS.map((group) => (
        <div
          key={group.path}
          className="premium-card p-5 sm:p-6"
        >
          <Link to={group.path} className="block group">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#8b1a1a] italic mb-2 group-hover:text-[#6c1212] transition-colors">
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
                  className="text-sm font-body text-[#8b1a1a]/70 hover:text-[#8b1a1a] flex items-center gap-1.5 transition-colors py-0.5"
                >
                  <ArrowRight className="w-3 h-3 opacity-50 shrink-0" />
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
);

const ProductSections = ({
  path,
  featured,
  trending,
  recommended,
  categoryLabel,
}: {
  path: string;
  featured: ReturnType<typeof getFeaturedForPath>;
  trending: ReturnType<typeof getTrendingForPath>;
  recommended: ReturnType<typeof getRecommendedForPath>;
  categoryLabel: string;
}) => {
  const hasProducts =
    featured.some(isValidProduct) ||
    trending.some(isValidProduct) ||
    recommended.some(isValidProduct);

  if (!hasProducts) {
    return <EmptyProductsState label={categoryLabel} />;
  }

  return (
  <>
    {featured.some(isValidProduct) && (
      <section className="py-6 sm:py-8">
        <SectionHeader
          eyebrow="Curated Selection"
          title="Featured Products"
          subtitle={`${featured.length} handcrafted pieces, precision CNC detailing and premium wood finishes from Bundi.`}
        />
        <ProductGrid products={featured} />
      </section>
    )}

    {trending.some(isValidProduct) && (
      <section className="py-6 sm:py-8 border-t border-[#8b1a1a]/8">
        <SectionHeader
          eyebrow="Collector Favorites"
          title="Trending Products"
          subtitle="Pieces our customers are loving right now in this collection."
        />
        <ProductGrid products={trending} columns="grid-cols-2 lg:grid-cols-4" />
      </section>
    )}

    {recommended.some(isValidProduct) && (
      <section className="py-6 sm:py-8 border-t border-[#8b1a1a]/8">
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
};

function buildFallbackConfig(path: string): CategoryPageConfig {
  const segments = path.replace(/^\/categories\/?/, "").split("/").filter(Boolean);
  const label = segments.length
    ? segments[segments.length - 1].replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Categories";

  return {
    path,
    categoryLabel: label,
    subcategoryLabel: segments.length > 1 ? label : undefined,
    hero: {
      title: label,
      description: `Explore our ${label.toLowerCase()} collection — handcrafted wooden decor from Bundi.`,
      bannerImage: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1600&q=80",
      eyebrow: "Handcrafted Collection",
    },
    relatedCollections: [],
    reviews: [],
    cta: {
      headline: "Craft your space with timeless wooden designs",
      subtext: "Every piece is made to order in our Bundi workshop.",
      buttonLabel: "Explore Custom Design",
      buttonPath: "/custom-design",
    },
  };
}

const CategoryCatalogPage = ({ path }: CategoryCatalogPageProps) => {
  const meta = getPageMeta(path);
  const config = getCategoryPageConfig(path) ?? buildFallbackConfig(path);
  usePageTitle(meta.title);

  const isIndex = path === "/categories";
  const isParent = isParentCategoryPath(path);
  const isSubcategory = isSubcategoryPath(path);

  const featured = getFeaturedForPath(path, 12);
  const trending = getTrendingForPath(path, 4);
  const recommended = getRecommendedForPath(path, 8);

  return (
    <div className="w-full">
      <Breadcrumbs items={meta.breadcrumbs} />
      <CategoryHero config={config} />

      {isIndex && <CategoriesOverview />}

      {path === PAINTINGS_PARENT_PATH && isParent && <PaintingArtistSpotlight />}

      {isParent && <SubcategoryCards parentPath={path} />}

      {(isParent || isSubcategory) && (
        <ProductSections
          path={path}
          featured={featured}
          trending={trending}
          recommended={recommended}
          categoryLabel={config.categoryLabel}
        />
      )}

      {config.reviews.length > 0 && <CustomerReviews config={config} />}
      <PremiumCta config={config} />
    </div>
  );
};

export default CategoryCatalogPage;
