import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, ShoppingBag, Star, Minus, Plus } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useQuickView } from "@/context/QuickViewContext";
import { resolveProduct } from "@/lib/resolveProduct";
import { onProductImageError } from "@/lib/productImage";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { cn } from "@/lib/utils";

const QuickViewModal = () => {
  const { productId, closeQuickView, resetQuickView } = useQuickView();
  const location = useLocation();
  const pathnameRef = useRef(location.pathname);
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

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      setQty(1);
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!productId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeQuickView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [productId, closeQuickView]);

  useEffect(() => {
    if (pathnameRef.current === location.pathname) return;
    pathnameRef.current = location.pathname;
    resetQuickView();
  }, [location.pathname, resetQuickView]);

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
        className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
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
            "relative w-full overflow-y-auto z-[10000] bg-white border border-[#8b1a1a]/10",
            "shadow-[0_32px_80px_rgba(139,26,26,0.25)]",
            "rounded-2xl",
            "max-w-[min(92vw,38rem)] sm:max-w-6xl",
            "max-h-[85dvh] sm:max-h-[90vh]",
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

          <div className="grid md:grid-cols-2 gap-0">
            <div className="relative min-h-[180px] sm:min-h-[280px] md:min-h-[360px] overflow-hidden bg-[#111]">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                decoding="async"
                className="w-full h-full min-h-[180px] sm:min-h-[280px] md:min-h-[360px] object-cover object-center"
                onError={(e) => onProductImageError(e, product.image)}
              />
            </div>
            <div className="p-4 sm:p-8 flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#8b1a1a]/50 font-body mb-1">
                {product.category}
                {product.subcategory ? ` · ${product.subcategory}` : ""}
              </p>
              <h2
                id="quick-view-title"
                className="font-display text-xl sm:text-2xl font-bold text-[#8b1a1a] italic mb-2 pr-10"
              >
                {product.name}
              </h2>
              <div className="flex items-center gap-1 mb-3 flex-wrap">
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
                <span className="text-xs text-[#8b1a1a]/50 font-body ml-1">
                  {product.rating} ({product.reviewCount} reviews)
                </span>
              </div>
              <div className="flex items-baseline gap-2 mb-4 flex-wrap">
                <span className="font-display text-2xl font-bold text-[#8b1a1a]">
                  ₹{product.price.toLocaleString("en-IN")}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-sm text-[#8b1a1a]/40 line-through">
                    ₹{product.originalPrice.toLocaleString("en-IN")}
                  </span>
                )}
              </div>
              <p className="text-sm text-[#4A2511]/70 font-body leading-relaxed mb-5 sm:mb-6 flex-1">
                {product.description}
              </p>

              <div className="flex items-center gap-3 mb-3 sm:mb-4">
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
                  <span className="w-10 text-center font-body text-sm font-semibold text-[#4A2511]">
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
                className="mt-4 text-center text-sm font-body text-[#8b1a1a] hover:underline"
              >
                View full details →
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(modal, document.body);
};

export default QuickViewModal;
