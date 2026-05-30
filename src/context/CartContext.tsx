import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { getProductById } from "@/lib/catalog";
import { useAuth } from "@/context/AuthContext";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  qty: number;
  image?: string;
  originalPrice?: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">, qty?: number, options?: { silent?: boolean }) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  subtotal: number;
  shipping: number;
  tax: number;
  promoCode: string;
  promoDiscount: number;
  setPromoCode: (code: string) => void;
  applyPromo: (code?: string) => boolean;
  grandTotal: number;
  /** @deprecated use subtotal, kept for CartDrawer compatibility */
  total: number;
  count: number;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);
const CART_STORAGE_KEY = "oncanvas_cart";

const PROMO_CODES: Record<string, number> = {
  WOOD10: 0.1,
  ONCANVAS15: 0.15,
  CRAFT20: 0.2,
};

const loadCart = (): CartItem[] => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveCart = (items: CartItem[]) => {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, openAuthModal } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [promoCode, setPromoCode] = useState("");
  const [promoDiscount, setPromoDiscount] = useState(0);
  useEffect(() => {
    setItems(loadCart());
  }, []);

  const persist = useCallback((next: CartItem[]) => {
    setItems(next);
    saveCart(next);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      if (items.length > 0) persist([]);
      setIsOpen(false);
      setPromoDiscount(0);
      setPromoCode("");
    }
  }, [isAuthenticated, isLoading, items.length, persist]);

  const requireAuth = useCallback(() => {
    if (isAuthenticated) return true;
    toast.info("Please log in to use your cart");
    openAuthModal("login");
    return false;
  }, [isAuthenticated, openAuthModal]);

  const setIsOpenSafe = useCallback(
    (open: boolean) => {
      if (open && !requireAuth()) return;
      setIsOpen(open);
    },
    [requireAuth],
  );

  const addItem = useCallback(
    (item: Omit<CartItem, "qty">, qty = 1, options?: { silent?: boolean }) => {
      if (!requireAuth()) return;

      const catalogProduct = getProductById(item.id);
      if (!catalogProduct) {
        toast.error("Product unavailable");
        return;
      }

      const cartItem: Omit<CartItem, "qty"> = {
        id: catalogProduct.id,
        name: catalogProduct.name,
        price: catalogProduct.price,
        image: catalogProduct.image,
        originalPrice: catalogProduct.originalPrice,
      };

      setItems((prev) => {
        const existing = prev.find((i) => i.id === cartItem.id);
        const updated = existing
          ? prev.map((i) => (i.id === cartItem.id ? { ...i, qty: i.qty + qty } : i))
          : [...prev, { ...cartItem, qty }];
        saveCart(updated);
        if (!options?.silent) {
          toast.success("Added to cart", {
            id: "cart-added",
            duration: 2500,
          });
        }
        return updated;
      });
      setIsOpen(true);
    },
    [requireAuth],
  );

  const removeItem = useCallback(
    (id: string) => {
      if (!requireAuth()) return;
      setItems((prev) => {
        const updated = prev.filter((i) => i.id !== id);
        saveCart(updated);
        toast.success("Removed from cart");
        return updated;
      });
    },
    [requireAuth],
  );

  const updateQty = useCallback(
    (id: string, qty: number) => {
      if (!requireAuth()) return;
      if (qty < 1) {
        removeItem(id);
        return;
      }
      setItems((prev) => {
        const updated = prev.map((i) => (i.id === id ? { ...i, qty } : i));
        saveCart(updated);
        return updated;
      });
    },
    [removeItem, requireAuth],
  );

  const clearCart = useCallback(() => {
    if (!requireAuth()) return;
    persist([]);
    setPromoDiscount(0);
    setPromoCode("");
  }, [persist, requireAuth]);

  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.qty, 0), [items]);
  const shipping = useMemo(() => (subtotal === 0 ? 0 : subtotal >= 5000 ? 0 : 199), [subtotal]);
  const tax = useMemo(() => Math.round(subtotal * 0.05), [subtotal]);
  const count = useMemo(() => items.reduce((s, i) => s + i.qty, 0), [items]);
  const grandTotal = useMemo(
    () => Math.max(0, subtotal + shipping + tax - promoDiscount),
    [subtotal, shipping, tax, promoDiscount],
  );

  const applyPromo = useCallback(
    (code?: string) => {
      const normalized = (code ?? promoCode).trim().toUpperCase();
      if (code) setPromoCode(normalized);
      const rate = PROMO_CODES[normalized];
      if (!rate) return false;
      setPromoDiscount(Math.round(subtotal * rate));
      return true;
    },
    [promoCode, subtotal],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQty,
        isOpen,
        setIsOpen: setIsOpenSafe,
        subtotal,
        shipping,
        tax,
        promoCode,
        promoDiscount,
        setPromoCode,
        applyPromo,
        grandTotal,
        total: subtotal,
        count,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
