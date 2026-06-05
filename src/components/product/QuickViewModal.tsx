import { useEffect, useState } from "react";
import { useBodyScrollLock } from "@/hooks/useBodyScrollLock";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, ShoppingBag, Star, Minus, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuickView } from "@/context/QuickViewContext";
import { resolveProduct } from "@/lib/resolveProduct";
import { onProductImageError } from "@/lib/productImage";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

const QuickViewModal = () => {
  const { productId, closeQuickView } = useQuickView();
  const product = resolveProduct(productId);
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const wished = product ? isInWishlist(product.id) : false;
  const isOpen = Boolean(productId && product);

  useEffect(() => {
    if (productId && !product) {
      closeQuickView();
    }
  }, [productId, product, closeQuickView]);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) setQty(1);
  }, [isOpen, productId]);

  useEffect(() => {
    if (!productId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [productId, closeQuickView]);

  if (!isOpen || !product) {
    return null;
  }

  const handleCart = () => {
    addItem(
      {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        originalPrice: product.originalPrice,
      },
      qty,
      { silent: true },
    );
    closeQuickView();
  };

  const handleWishlist = () => {
    toggleWishlist({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  const modal = (
    <AnimatePresence>
      <motion.div
        key="quick-view-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[10100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        onClick={closeQuickView}
        role="presentation"
      >
        <motion.div
          key="quick-view-panel"
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "relative w-full overflow-hidden z-[10101] bg-white border border-[#8b1a1a]/10",
            "shadow-[0_32px_80px_rgba(139,26,26,0.25)]",
            "rounded-2xl",
            "max-w-[min(96vw,36rem)] sm:max-w-5xl lg:max-w-6xl",
            "max-h-[92dvh]",
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={closeQuickView}
            className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 p-2 rounded-full bg-white/95 text-[#8b1a1a] hover:bg-[#8b1a1a]/5 shadow-sm"
            aria-label="Close quick view"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 max-h-[92dvh]">
            <div className="relative h-56 sm:h-72 md:h-auto md:min-h-[400px] lg:min-h-[440px] overflow-hidden bg-[#111]">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center md:absolute md:inset-0"
                onError={(e) => onProductImageError(e, product.image)}
              />
            </div>

            <div className="p-5 sm:p-8 flex flex-col gap-4 min-h-0">
              <div className="space-y-2 min-h-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#8b1a1a]/50 font-body">
                  {product.category}
                  {product.subcategory ? ` · ${product.subcategory}` : ""}
                </p>
                <h2
                  id="quick-view-title"
                  className="font-display text-xl sm:text-2xl font-bold text-[#8b1a1a] italic leading-tight pr-10 line-clamp-2"
                >
                  {product.name}
                </h2>
                <div className="flex items-center gap-1 flex-wrap">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "w-3.5 h-3.5",
                        i < Math.floor(product.rating)
                          ? "fill-amber-500 text-amber-500"
                          : "text-[#8b1a1a]/15",
                      )}
                    />
                  ))}
                  <span className="text-xs text-[#8b1a1a]/50 font-numeric ml-1">
                    {product.rating} ({product.reviewCount} reviews)
                  </span>
                </div>
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="font-numeric text-2xl font-bold text-[#8b1a1a]">
                    ₹{product.price.toLocaleString("en-IN")}
                  </span>
                  {product.originalPrice && product.originalPrice > product.price && (
                    <span className="text-sm text-[#8b1a1a]/40 line-through font-numeric">
                      ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#4A2511]/70 font-body leading-relaxed line-clamp-3">
                  {product.description}
                </p>
              </div>

              <div className="shrink-0 space-y-3 mt-auto">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-body text-[#4A2511]/70 uppercase tracking-wider">Qty</span>
                  <div className="flex items-center border border-[#8b1a1a]/15 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="p-2 text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="w-10 text-center font-numeric text-sm font-semibold text-[#4A2511]">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQty((q) => q + 1)}
                      className="p-2 text-[#8b1a1a] hover:bg-[#8b1a1a]/5"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    onClick={handleCart}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#8b1a1a] text-white font-body font-semibold text-sm hover:bg-[#6c1212]"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Cart
                  </button>
                  <button
                    type="button"
                    onClick={handleWishlist}
                    className={cn(
                      "flex items-center justify-center gap-2 py-3 px-4 rounded-xl border font-body font-semibold text-sm transition-colors",
                      wished
                        ? "border-[#8b1a1a] bg-[#8b1a1a]/10 text-[#8b1a1a]"
                        : "border-[#8b1a1a]/20 text-[#8b1a1a]",
                    )}
                    aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
                  >
                    <Heart className={cn("w-4 h-4", wished && "fill-current")} />
                  </button>
                </div>

                <Link
                  to={`/product/${product.id}`}
                  onClick={closeQuickView}
                  className="block text-center text-sm font-body text-[#8b1a1a] hover:underline"
                >
                  View full details →
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
};

export default QuickViewModal;
