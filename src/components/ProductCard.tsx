import { ShoppingBag, Eye } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useQuickView } from "@/context/QuickViewContext";
import { Product } from "@/lib/data";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";
import WishlistHeart from "@/components/WishlistHeart";
import { onProductImageError } from "@/lib/productImage";

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addItem: addToCart, setIsOpen: setCartOpen } = useCart();
  const { isInWishlist, openSelectModal, removeFromAllCollections } = useWishlist();
  const { openQuickView } = useQuickView();
  const { isAuthenticated, setIsAuthModalOpen } = useAuth();
  const isWished = isInWishlist(product.id.toString());
  const navigate = useNavigate();

  const handleWishlistClick = () => {
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }
    if (isWished) {
      removeFromAllCollections(product.id.toString());
    } else {
      openSelectModal({
        productId: product.id.toString(),
        name: product.name,
        price: product.price,
        image: product.image,
      });
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }
    addToCart({
      id: String(product.id),
      name: product.name,
      price: product.price,
      image: product.image,
    });
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }
    addToCart({
      id: String(product.id),
      name: product.name,
      price: product.price,
      image: product.image,
    });
    setCartOpen(true);
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.stopPropagation();
    openQuickView(String(product.id));
  };

  const handleNavigateToDetail = () => {
    window.scrollTo({ top: 0, behavior: "instant" });
    navigate(`/product/${product.id}`);
  };

  return (
    <div
      onClick={handleNavigateToDetail}
      className="group relative bg-white border border-border/40 hover:shadow-xl transition-all duration-500 rounded-sm p-3 cursor-pointer h-full flex flex-col"
    >
      <div className="relative h-[320px] overflow-hidden rounded-xl bg-[#111] mb-4">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
          onError={(e) => onProductImageError(e, product.image)}
        />

        <div className="absolute top-3 right-3 z-10">
          <WishlistHeart isWished={isWished} onClick={handleWishlistClick} size="sm" />
        </div>
      </div>

      <div className="flex-1 flex flex-col px-1">
        <p className="text-[10px] text-muted-foreground font-body uppercase tracking-[0.2em] mb-1">
          {product.category}
        </p>
        <h3 className="font-body text-sm font-medium text-foreground leading-tight mb-2 line-clamp-2 min-h-[2.5rem] group-hover:text-primary transition-colors">
          {product.name}
        </h3>

        <div className="mt-auto">
          <div className="flex items-center justify-between mb-4">
            <p className="font-numeric text-base font-semibold text-foreground">
              ₹{product.price.toLocaleString("en-IN")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={handleQuickView}
              className="flex-1 py-2 bg-[#F9F7F5] text-[#4A2511] border border-[#8b1a1a]/15 text-[10px] font-bold uppercase tracking-wider rounded-sm hover:bg-[#8b1a1a]/5 transition-all flex items-center justify-center gap-1.5 font-display"
            >
              <Eye className="w-3 h-3" />
              View
            </button>
            <button
              onClick={handleAddToCart}
              className="flex-1 py-2 bg-primary/10 text-primary border border-primary text-[10px] font-bold uppercase tracking-wider rounded-sm hover:bg-primary hover:text-primary-foreground transition-all flex items-center justify-center gap-1.5 font-display"
            >
              <ShoppingBag className="w-3 h-3" />
              Add
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 py-2 bg-secondary text-secondary-foreground text-[10px] font-bold uppercase tracking-wider rounded-sm hover:bg-secondary/90 transition-all font-display"
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
