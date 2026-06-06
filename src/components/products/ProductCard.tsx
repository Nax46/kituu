import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import type { MockProduct } from "@/lib/mockProducts";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { cn } from "@/lib/utils";
import { onProductImageError } from "@/lib/productImage";

interface ProductCardProps {
  product: MockProduct;
  className?: string;
}

const badgeStyles: Record<string, string> = {
  New: "bg-emerald-700/90 text-white",
  Trending: "bg-amber-700/90 text-white",
  "Best Seller": "bg-primary text-primary-foreground",
  "Limited Edition": "bg-[#4A2511] text-[#F9F7F5]",
};

const ProductCard = ({ product, className }: ProductCardProps) => {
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
    e.nativeEvent.stopImmediatePropagation();
    openQuickView(String(product.id));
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
    <article className={cn("product-card-reveal group h-full", className)}>
      <div className="premium-card">
        <div className="relative h-[180px] xs:h-[200px] sm:h-[320px] overflow-hidden rounded-xl bg-[#111] shrink-0">
          <Link to={`/product/${product.id}`} className="block absolute inset-0" aria-label={product.name}>
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
              onError={(e) => onProductImageError(e, product.image)}
            />
          </Link>

          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-1 p-2.5 pointer-events-none">
            {product.badge ? (
              <span
                className={cn(
                  "pointer-events-auto px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-wider font-body shadow-sm max-w-[55%] truncate",
                  badgeStyles[product.badge] ?? badgeStyles.New,
                )}
              >
                {product.badge}
              </span>
            ) : (
              <span />
            )}
            <div className="flex flex-col items-end gap-1.5 pointer-events-auto shrink-0">
              {discount && (
                <span className="px-1.5 py-0.5 rounded-full bg-white/95 text-primary text-[9px] font-bold font-numeric shadow-sm">
                  -{discount}%
                </span>
              )}
              <button
                type="button"
                onClick={handleWishlist}
                className={cn(
                  "w-7 h-7 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm",
                  wished
                    ? "bg-primary text-primary-foreground"
                    : "bg-white/95 text-primary/70 hover:text-primary active:scale-95",
                )}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart className={cn("w-3.5 h-3.5 sm:w-4 sm:h-4", wished && "fill-current")} />
              </button>
            </div>
          </div>

          <div
            className={cn(
              "hidden md:flex absolute inset-x-0 bottom-0 z-20 p-2.5 gap-2 pointer-events-none",
              "translate-y-full opacity-0",
              "group-hover:translate-y-0 group-hover:opacity-100",
              "transition-all duration-300 ease-out",
            )}
          >
            <button
              type="button"
              onClick={handleQuickView}
              className="type-btn flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/95 text-foreground text-xs hover:bg-white pointer-events-auto"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              Quick View
            </button>
            <button
              type="button"
              onClick={handleCart}
              className="type-btn flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs hover:bg-primary/90 pointer-events-auto"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              Add
            </button>
          </div>
        </div>

        <div className="premium-card-body !p-3 sm:!p-[1.125rem]">
          <Link to={`/product/${product.id}`} className="flex flex-col flex-1 min-h-0">
            <p className="type-eyebrow mb-0.5 truncate normal-case tracking-[0.16em]">{product.category}</p>
            <h3 className="type-card-title text-[15px] leading-snug sm:text-card-title line-clamp-2 min-h-[2rem] sm:min-h-[2.5rem] group-hover:text-primary transition-colors duration-200 mb-1">
              {product.name}
            </h3>

            <div className="flex items-center gap-0.5 mb-1.5 flex-wrap">
              <div className="flex items-center gap-px shrink-0">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={cn(
                      "w-3 h-3 shrink-0",
                      i < Math.floor(product.rating)
                        ? "fill-amber-500 text-amber-500"
                        : "fill-primary/12 text-primary/12",
                    )}
                  />
                ))}
              </div>
              <span className="text-[10px] text-primary/50 font-numeric truncate">
                {product.rating} ({product.reviewCount})
              </span>
            </div>

            <div className="mt-auto flex items-baseline gap-1.5 flex-wrap pt-0.5">
              <span className="font-numeric text-base sm:text-lg font-bold text-primary leading-none">
                ₹{product.price.toLocaleString("en-IN")}
              </span>
              {product.originalPrice && (
                <span className="text-[11px] text-primary/40 line-through font-numeric leading-none">
                  ₹{product.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </div>
          </Link>

          <div className="md:hidden flex gap-1.5 mt-2 pt-2 border-t border-[#8b1a1a]/10">
            <button
              type="button"
              onClick={handleQuickView}
              className="type-btn flex-1 flex items-center justify-center gap-1 py-1 rounded-lg border border-[#8b1a1a]/15 bg-[#F9F7F5] text-[#4A2511] text-[10.5px] min-h-[32px]"
            >
              <Eye className="w-3.5 h-3.5 shrink-0" />
              View
            </button>
            <button
              type="button"
              onClick={handleCart}
              className="type-btn flex-1 flex items-center justify-center gap-1 py-1 rounded-lg bg-primary text-primary-foreground text-[10.5px] min-h-[32px]"
            >
              <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
