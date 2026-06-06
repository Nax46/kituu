import { useState } from "react";
import { motion } from "framer-motion";
import { Share2, ShoppingBag, Star, Truck, Shield, RotateCcw, Minus, Plus, Bell } from "lucide-react";
import { toast } from "sonner";
import type { StoreProduct } from "@/lib/catalog";
import { getRelatedProducts } from "@/lib/catalog";
import ProductGallery from "./ProductGallery";
import ProductCard from "@/components/products/ProductCard";
import { mockProductFromStore } from "@/lib/catalogUtils";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import WishlistHeart from "@/components/WishlistHeart";
import { cn } from "@/lib/utils";
import ProductDescriptionBlock from "./ProductDescriptionBlock";
import {
  getAvailableStock,
  getStockBadgeClass,
  getStockLabel,
  getStockLevel,
  isSoldOut,
} from "@/lib/stockStatus";
import NotifyMeModal from "./NotifyMeModal";

interface ProductDetailsProps {
  product: StoreProduct;
}

const ProductDetails = ({ product }: ProductDetailsProps) => {
  const [qty, setQty] = useState(1);
  const [notifyOpen, setNotifyOpen] = useState(false);
  const { addItem, setIsOpen } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wished = isInWishlist(product.id);
  const related = getRelatedProducts(product).filter((p) => p?.id && p?.name);
  const available = getAvailableStock(product);
  const stockLevel = getStockLevel(product);
  const soldOut = isSoldOut(product);
  const rating = Number.isFinite(product.rating) ? product.rating : 0;
  const reviewCount = Number.isFinite(product.reviewCount) ? product.reviewCount : 0;
  const features = product.features ?? [];
  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const handleAddToCart = () => {
    if (soldOut) return;
    if (qty > available) {
      toast.error(`Only ${available} available in stock`);
      return;
    }
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        originalPrice: product.originalPrice,
      },
      qty,
    );
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setIsOpen(true);
  };

  const handleShare = async () => {
    try {
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: product.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Link copied to clipboard");
      }
    } catch {
      /* user cancelled share or clipboard denied */
    }
  };

  const handleWishlist = () => {
    toggleWishlist({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  return (
    <div>
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 mb-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <ProductGallery
            images={product.images}
            image={product.image}
            galleryImages={product.galleryImages}
            name={product.name}
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="flex flex-col"
        >
          <div className="flex items-start justify-between gap-4 mb-2">
            <span className="text-xs uppercase tracking-[0.3em] text-[#8b1a1a]/50 font-body">
              {product.category || "OnCanvas Collection"}
            </span>
            <WishlistHeart isWished={wished} onClick={handleWishlist} size="md" buttonClassName="p-3" />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#8b1a1a] italic leading-tight mb-4">
            {product.name}
          </h1>

          <div className="flex items-center gap-1 mb-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-4 h-4",
                  i < Math.floor(rating)
                    ? "fill-amber-500 text-amber-500"
                    : "text-[#8b1a1a]/15",
                )}
              />
            ))}
            <span className="text-sm text-[#8b1a1a]/60 font-numeric ml-2">
              {rating} · {reviewCount} reviews
            </span>
          </div>

          <div className="flex flex-wrap items-baseline gap-3 mb-6">
            <span className="font-numeric text-3xl font-bold text-[#8b1a1a]">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.originalPrice && (
              <span className="text-lg text-[#8b1a1a]/40 line-through font-numeric">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
            {discount && (
              <span className="text-xs bg-[#8b1a1a] text-white px-2 py-1 rounded-full font-bold font-numeric">
                {discount}% OFF
              </span>
            )}
          </div>

          <p
            className={cn(
              "inline-flex text-xs font-body font-semibold px-3 py-1.5 rounded-full mb-2 w-fit",
              getStockBadgeClass(stockLevel),
            )}
          >
            {getStockLabel(product)}
          </p>
          {!soldOut && available > 0 ? (
            <p className="text-[11px] text-[#8b1a1a]/50 font-body mb-6">
              {available} available · {product.reservedStock ? `${product.reservedStock} reserved` : "Ready to ship"}
            </p>
          ) : (
            <p className="text-[11px] uppercase tracking-wider text-red-600/80 font-body font-semibold mb-6">
              Sold Out
            </p>
          )}

          <ProductDescriptionBlock description={product.description} />

          {features.length > 0 ? <ul className="space-y-2 mb-8">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm font-body text-[#4A2511]/70">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8b1a1a]" />
                {f}
              </li>
            ))}
          </ul> : null}

          {!soldOut ? (
            <>
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-body text-[#8b1a1a]/60">Quantity</span>
                <div className="flex items-center border border-[#8b1a1a]/15 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#8b1a1a]/5"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-body font-semibold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(available, 1), q + 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-[#8b1a1a]/5"
                    disabled={available > 0 && qty >= available}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-[#8b1a1a] text-[#8b1a1a] font-body font-semibold text-sm hover:bg-[#8b1a1a]/5 transition-colors"
                >
                  <ShoppingBag className="w-4 h-4" /> Add to Cart
                </button>
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="flex-1 py-4 rounded-xl bg-[#8b1a1a] text-white font-body font-semibold text-sm hover:bg-[#6c1212] transition-colors"
                >
                  Buy Now
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="sm:w-12 flex items-center justify-center py-4 rounded-xl border border-[#8b1a1a]/15 text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
                  aria-label="Share"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <div className="flex-1 py-4 rounded-xl border-2 border-red-200 bg-red-50 text-red-700 font-body font-bold text-sm text-center uppercase tracking-wider">
                Sold Out
              </div>
              <button
                type="button"
                onClick={() => setNotifyOpen(true)}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-[#8b1a1a] text-white font-body font-semibold text-sm hover:bg-[#6c1212] transition-colors"
              >
                <Bell className="w-4 h-4" /> Notify Me
              </button>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4 border-t border-[#8b1a1a]/10 pt-8">
            {[
              { icon: Truck, label: "Free delivery ₹5000+" },
              { icon: Shield, label: "Premium quality" },
              { icon: RotateCcw, label: "Easy returns" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center text-center gap-2">
                <Icon className="w-5 h-5 text-[#8b1a1a]/50" />
                <span className="text-[10px] font-body uppercase tracking-wider text-[#8b1a1a]/50">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <NotifyMeModal
        open={notifyOpen}
        onOpenChange={setNotifyOpen}
        productId={Number(product.id)}
        productName={product.name}
      />

      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#8b1a1a] italic mb-8">
            Related Products
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={mockProductFromStore(p)} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
