import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import FixedSiteHeader from "@/components/layout/FixedSiteHeader";
import HeaderSpacer from "@/components/layout/HeaderSpacer";
import Footer from "@/components/home/Footer";
import MarqueeStrip from "@/components/MarqueeStrip";
import TrustStrip from "@/components/TrustStrip";
import CartDrawer from "@/components/CartDrawer";
import WishlistDrawer from "@/components/WishlistDrawer";
import AuthModal from "@/components/AuthModal";
import ProductRecommendations from "@/components/ProductRecommendations";
import ProductDetails from "@/components/product/ProductDetails";
import {
  getProductById,
  mapRawToStoreProduct,
  MONGO_PRODUCT_ID_MIN,
  resolveProductApiId,
  type StoreProduct,
} from "@/lib/catalog";
import { getProductByNumericId } from "@/lib/data";
import { usePageTitle } from "@/components/layout/usePageTitle";
import { useCatalog } from "@/context/CatalogContext";
import { getApiUrl } from "@/lib/api";

const ProductPage = () => {
  const { id } = useParams();
  const { catalogRevision, isLoading: catalogLoading } = useCatalog();
  const [product, setProduct] = useState<StoreProduct | undefined>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setProduct(undefined);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const load = async () => {
      const applyApiProduct = (data: Record<string, unknown>) => {
        if (!cancelled) setProduct(mapRawToStoreProduct(data));
      };

      const fetchById = async (productId: string) => {
        const res = await fetch(`${getApiUrl()}/products/${encodeURIComponent(productId)}`);
        const json = await res.json();
        if (json?.success && json.data) {
          applyApiProduct(json.data as Record<string, unknown>);
          return true;
        }
        return false;
      };

      const fetchByImage = async (image: string) => {
        const res = await fetch(
          `${getApiUrl()}/products/lookup?image=${encodeURIComponent(image)}`,
        );
        const json = await res.json();
        if (json?.success && json.data) {
          applyApiProduct(json.data as Record<string, unknown>);
          return true;
        }
        return false;
      };

      try {
        const apiId = resolveProductApiId(id);
        if (await fetchById(apiId)) return;

        const numeric = Number(id);
        if (!Number.isNaN(numeric) && numeric < MONGO_PRODUCT_ID_MIN) {
          const staticProduct = getProductByNumericId(numeric);
          if (staticProduct?.image && (await fetchByImage(staticProduct.image))) return;
        }
      } catch {
        /* fall through to catalog */
      }

      if (!cancelled) {
        setProduct(getProductById(id));
      }
    };

    void load().finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id, catalogRevision]);

  usePageTitle(product ? `${product.name} | OnCanvas` : "Product | OnCanvas");

  if (loading || catalogLoading) {
    return (
      <div className="min-h-screen bg-background text-center px-4">
        <FixedSiteHeader />
        <HeaderSpacer />
        <div className="pt-8 font-body text-[#8b1a1a]/60">Loading product…</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background text-center px-4">
        <FixedSiteHeader />
        <HeaderSpacer />
        <div className="pt-8">
          <p className="font-display text-xl text-[#8b1a1a] mb-4">Product not found</p>
          <Link to="/" className="text-[#8b1a1a] font-body underline">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <FixedSiteHeader />
      <HeaderSpacer />
      <main className="page-container px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <ProductDetails product={product} />
        <ProductRecommendations currentProductId={product.id} />
      </main>
      <MarqueeStrip />
      <TrustStrip />
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AuthModal />
    </div>
  );
};

export default ProductPage;
