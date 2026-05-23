import { motion } from "framer-motion";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { MockProduct } from "@/lib/mockProducts";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  product: MockProduct;
  className?: string;
  index?: number;
}

const badgeStyles: Record<string, string> = {
  New: "bg-emerald-700/90 text-white",
  Trending: "bg-amber-700/90 text-white",
  "Best Seller": "bg-primary text-primary-foreground",
  "Limited Edition": "bg-[#4A2511] text-[#F9F7F5]",
};

const ProductCard = ({ product, className, index = 0 }: ProductCardProps) => {
  const { addItem } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { openQuickView } = useQuickView();
  const wished = isInWishlist(product.id);

  const discount =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null;

  const handleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      originalPrice: product.originalPrice,
    });
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView(product.id);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-24px" }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.24) }}
      className={cn("group h-full", className)}
    >
      <div className="relative h-full flex flex-col rounded-xl sm:rounded-2xl border border-[#7D624D]/10 bg-white overflow-hidden shadow-[0_4px_20px_rgba(125,98,77,0.07)] hover:shadow-[0_16px_40px_rgba(125,98,77,0.14)] hover:-translate-y-0.5 transition-all duration-400">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#F3EDE8]">
          <Link to={`/product/${product.id}`} className="block absolute inset-0" aria-label={product.name}>
            <img
              src={product.image}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
              loading="lazy"
            />
          </Link>
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1810]/45 via-transparent to-transparent pointer-events-none" />

          {product.badge && (
            <span
              className={cn(
                "absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider font-body shadow-sm",
                badgeStyles[product.badge] ?? badgeStyles.New,
              )}
            >
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 z-10 px-2 py-0.5 rounded-full bg-white/95 text-primary text-[9px] sm:text-[10px] font-bold font-body shadow-sm">
              -{discount}%
            </span>
          )}

          <button
            type="button"
            onClick={handleWishlist}
            className={cn(
              "absolute z-20 w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm",
              discount ? "top-11 right-2.5 sm:top-12 sm:right-3" : "top-2.5 right-2.5 sm:top-3 sm:right-3",
              wished
                ? "bg-primary text-primary-foreground scale-105"
                : "bg-white/95 text-primary/70 hover:text-primary active:scale-95",
            )}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={cn("w-4 h-4", wished && "fill-current")} />
          </button>

          {/* Overlay actions — always visible on touch, hover reveal on desktop */}
          <div className="absolute inset-x-0 bottom-0 z-10 p-2 sm:p-2.5 flex gap-1.5 sm:gap-2 translate-y-0 md:translate-y-full md:group-hover:translate-y-0 transition-transform duration-300">
            <button
              type="button"
              onClick={handleQuickView}
              className="flex-1 flex items-center justify-center gap-1 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-white/95 backdrop-blur text-foreground text-[11px] sm:text-xs font-semibold font-body hover:bg-white active:scale-[0.98] min-h-[40px] sm:min-h-[44px]"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Quick View</span>
            </button>
            <button
              type="button"
              onClick={handleCart}
              className="flex-1 flex items-center justify-center gap-1 py-2.5 sm:py-3 rounded-lg sm:rounded-xl bg-primary text-primary-foreground text-[11px] sm:text-xs font-semibold font-body hover:bg-primary/90 active:scale-[0.98] min-h-[40px] sm:min-h-[44px]"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Add</span>
            </button>
          </div>
        </div>

        <Link to={`/product/${product.id}`} className="flex flex-col flex-1 p-3 sm:p-4">
          <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-primary/45 font-body mb-1 truncate">
            {product.category}
          </p>
          <h3 className="font-body text-[13px] sm:text-sm font-semibold text-[#4A2511] leading-snug mb-2 line-clamp-2 min-h-[2.5rem] sm:min-h-[2.75rem] group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center gap-0.5 mb-2.5 sm:mb-3 min-h-[18px]">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={cn(
                  "w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0",
                  i < Math.floor(product.rating)
                    ? "fill-amber-500 text-amber-500"
                    : "fill-primary/12 text-primary/12",
                )}
              />
            ))}
            <span className="text-[10px] sm:text-[11px] text-primary/50 font-body ml-1 leading-none whitespace-nowrap">
              {product.rating} ({product.reviewCount})
            </span>
          </div>

          <div className="mt-auto flex items-baseline gap-2 pt-0.5">
            <span className="font-display text-base sm:text-lg font-bold text-primary">
              ₹{product.price.toLocaleString("en-IN")}
            </span>
            {product.originalPrice && (
              <span className="text-xs sm:text-sm text-primary/40 line-through font-body">
                ₹{product.originalPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </Link>
      </div>
    </motion.article>
  );
};

export default ProductCard;
