import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ChevronRight, Search } from "lucide-react";
import FixedSiteHeader from "@/components/layout/FixedSiteHeader";
import HeaderSpacer from "@/components/layout/HeaderSpacer";
import Footer from "@/components/home/Footer";
import MarqueeStrip from "@/components/MarqueeStrip";
import TrustStrip from "@/components/TrustStrip";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import AuthModal from "@/components/AuthModal";
import ProductCard from "@/components/ProductCard";
import { searchAllProducts } from "@/lib/catalog";
import { getProductByNumericId } from "@/lib/data";
import { saveRecentSearch } from "@/components/product/SearchSuggestions";
import { useScrollFadeIn } from "@/hooks/useScrollFadeIn";

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const fadeIn = useScrollFadeIn();
  const query = (searchParams.get("q") ?? "").trim();

  const products = useMemo(() => {
    if (!query) return [];
    return searchAllProducts(query)
      .map((item) => getProductByNumericId(Number(item.id)))
      .filter((product): product is NonNullable<typeof product> => Boolean(product));
  }, [query]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <FixedSiteHeader />
      <HeaderSpacer />

      <section className="pt-6 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="page-container">
          <nav className="flex items-center gap-2 mb-8 text-[10px] font-body tracking-[0.2em] uppercase text-muted-foreground">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-foreground font-medium">Search</span>
          </nav>

          <div className="text-center mb-12" ref={fadeIn}>
            <p className="text-xs font-body tracking-[0.3em] uppercase text-muted-foreground mb-3">
              Search results
            </p>
            {query ? (
              <>
                <h1 className="text-3xl sm:text-4xl font-display font-light text-foreground mb-3">
                  Results for &ldquo;{query}&rdquo;
                </h1>
                <p className="text-sm text-muted-foreground font-body">
                  {products.length === 0
                    ? "No matching products found"
                    : `${products.length} product${products.length === 1 ? "" : "s"} found`}
                </p>
              </>
            ) : (
              <h1 className="text-3xl sm:text-4xl font-display font-light text-foreground mb-3">
                Search our catalog
              </h1>
            )}
            <div className="w-20 h-px bg-primary/30 mx-auto mt-6" />
          </div>

          {!query ? (
            <div className="text-center py-24 border border-dashed border-border rounded-sm">
              <Search className="w-10 h-10 text-primary/30 mx-auto mb-4" />
              <p className="text-muted-foreground font-body mb-6">
                Enter a product name, category, or keyword to find related items.
              </p>
              <Link
                to="/"
                className="text-primary border-b border-primary pb-1 font-body text-xs uppercase tracking-widest hover:opacity-70 transition-opacity"
              >
                Back to home
              </Link>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-24 border border-dashed border-border rounded-sm">
              <Search className="w-10 h-10 text-primary/30 mx-auto mb-4" />
              <p className="text-muted-foreground font-body italic mb-2">
                No products matched &ldquo;{query}&rdquo;
              </p>
              <p className="text-sm text-muted-foreground/80 font-body mb-6">
                Try shorter keywords, category names like &ldquo;lamps&rdquo; or &ldquo;wall art&rdquo;, or check spelling.
              </p>
              <Link
                to="/"
                onClick={() => query && saveRecentSearch(query)}
                className="text-primary border-b border-primary pb-1 font-body text-xs uppercase tracking-widest hover:opacity-70 transition-opacity"
              >
                Back to home
              </Link>
            </div>
          )}
        </div>
      </section>

      <MarqueeStrip />
      <TrustStrip />
      <Footer />

      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </div>
  );
};

export default SearchResults;
