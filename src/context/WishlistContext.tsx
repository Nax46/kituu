import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export interface WishlistItem {
  productId: string;
  name: string;
  price: number;
  image?: string;
  addedAt?: string;
}

export interface WishlistCollection {
  _id: string;
  name: string;
  isDefault: boolean;
  items: WishlistItem[];
}

export interface PendingWishlistItem {
  productId: string;
  name: string;
  price: number;
  image?: string;
}

interface WishlistContextType {
  collections: WishlistCollection[];
  items: WishlistItem[];
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeCollectionId: string | null;
  setActiveCollectionId: (id: string | null) => void;
  isLoading: boolean;
  totalItemCount: number;
  isInWishlist: (productId: string) => boolean;
  toggleWishlist: (item: PendingWishlistItem) => void;
  getCollectionsForProduct: (productId: string) => WishlistCollection[];
  openSelectModal: (item: PendingWishlistItem) => void;
  closeSelectModal: () => void;
  selectModalOpen: boolean;
  pendingItem: PendingWishlistItem | null;
  addToCollections: (collectionIds: string[], item: PendingWishlistItem, newListName?: string) => Promise<void>;
  removeFromAllCollections: (productId: string) => void;
  removeFromCollection: (collectionId: string, productId: string) => void;
  createCollection: (name: string) => Promise<WishlistCollection | null>;
  deleteCollection: (collectionId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | null>(null);
const STORAGE_KEY = "oncanvas_wishlist_collections";
const LEGACY_STORAGE_KEY = "oncanvas_wishlist";
const DEFAULT_COLLECTION_ID = "my-list";

const defaultCollections = (): WishlistCollection[] => [
  { _id: DEFAULT_COLLECTION_ID, name: "My List", isDefault: true, items: [] },
];

const loadCollections = (): WishlistCollection[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    /* fall through to legacy migration */
  }

  try {
    const legacy = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      const items = JSON.parse(legacy);
      if (Array.isArray(items) && items.length > 0) {
        return [{ _id: DEFAULT_COLLECTION_ID, name: "My List", isDefault: true, items }];
      }
    }
  } catch {
    /* ignore */
  }

  return defaultCollections();
};

const saveCollections = (collections: WishlistCollection[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collections));
};

const uniqueItems = (collections: WishlistCollection[]): WishlistItem[] => {
  const seen = new Set<string>();
  const result: WishlistItem[] = [];
  for (const col of collections) {
    for (const item of col.items) {
      if (!seen.has(item.productId)) {
        seen.add(item.productId);
        result.push(item);
      }
    }
  }
  return result;
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
};

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading, openAuthModal } = useAuth();
  const [collections, setCollections] = useState<WishlistCollection[]>(defaultCollections);
  const [isOpen, setIsOpen] = useState(false);
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(DEFAULT_COLLECTION_ID);
  const [selectModalOpen, setSelectModalOpen] = useState(false);
  const [pendingItem, setPendingItem] = useState<PendingWishlistItem | null>(null);

  useEffect(() => {
    setCollections(loadCollections());
  }, []);

  const persist = useCallback((next: WishlistCollection[]) => {
    setCollections(next);
    saveCollections(next);
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      persist(defaultCollections());
      setIsOpen(false);
      setSelectModalOpen(false);
      setPendingItem(null);
    }
  }, [isAuthenticated, isLoading, persist]);

  const requireAuth = useCallback(() => {
    if (isAuthenticated) return true;
    toast.info("Please log in to use your wishlist");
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

  const items = useMemo(() => uniqueItems(collections), [collections]);

  const isInWishlist = useCallback(
    (productId: string) => collections.some((c) => c.items.some((i) => i.productId === productId)),
    [collections],
  );

  const getDefaultCollectionId = useCallback(
    () => collections.find((c) => c.isDefault)?._id ?? collections[0]?._id ?? DEFAULT_COLLECTION_ID,
    [collections],
  );

  const addItemToCollection = useCallback(
    (collectionId: string, item: PendingWishlistItem) => {
      const wishlistItem = { ...item, addedAt: new Date().toISOString() };
      const next = collections.map((c) =>
        c._id === collectionId && !c.items.some((i) => i.productId === item.productId)
          ? { ...c, items: [...c.items, wishlistItem] }
          : c,
      );
      persist(next);
      const name = collections.find((c) => c._id === collectionId)?.name ?? "wishlist";
      toast.success(`Saved to "${name}"`);
    },
    [collections, persist],
  );

  const promptWishlistSelection = useCallback(
    (item: PendingWishlistItem) => {
      setPendingItem(item);
      setSelectModalOpen(true);
    },
    [],
  );

  const addToWishlist = useCallback(
    (item: PendingWishlistItem) => {
      if (!requireAuth()) return;
      if (isInWishlist(item.productId)) return;

      if (collections.length > 1) {
        promptWishlistSelection(item);
        return;
      }

      addItemToCollection(getDefaultCollectionId(), item);
    },
    [requireAuth, isInWishlist, collections.length, promptWishlistSelection, addItemToCollection, getDefaultCollectionId],
  );

  const toggleWishlist = useCallback(
    (item: PendingWishlistItem) => {
      if (!requireAuth()) return;
      if (isInWishlist(item.productId)) {
        const next = collections.map((c) => ({
          ...c,
          items: c.items.filter((i) => i.productId !== item.productId),
        }));
        persist(next);
        toast.success("Removed from wishlist");
      } else {
        addToWishlist(item);
      }
    },
    [collections, isInWishlist, persist, requireAuth, addToWishlist],
  );

  const removeFromAllCollections = useCallback(
    (productId: string) => {
      if (!requireAuth()) return;
      const next = collections.map((c) => ({
        ...c,
        items: c.items.filter((i) => i.productId !== productId),
      }));
      persist(next);
      toast.success("Removed from wishlist");
    },
    [collections, persist, requireAuth],
  );

  const removeFromCollection = useCallback(
    (collectionId: string, productId: string) => {
      if (!requireAuth()) return;
      const next = collections.map((c) =>
        c._id === collectionId
          ? { ...c, items: c.items.filter((i) => i.productId !== productId) }
          : c,
      );
      persist(next);
      toast.success("Removed from wishlist");
    },
    [collections, persist, requireAuth],
  );

  const openSelectModal = useCallback(
    (item: PendingWishlistItem) => {
      addToWishlist(item);
    },
    [addToWishlist],
  );

  const closeSelectModal = useCallback(() => {
    setSelectModalOpen(false);
    setPendingItem(null);
  }, []);

  const addToCollections = useCallback(
    async (collectionIds: string[], item: PendingWishlistItem, newListName?: string) => {
      if (!requireAuth()) return;

      let next = [...collections];
      const wishlistItem = { ...item, addedAt: new Date().toISOString() };

      if (newListName?.trim()) {
        const id = `wl-${Date.now()}`;
        next = [...next, { _id: id, name: newListName.trim(), isDefault: false, items: [wishlistItem] }];
      }

      next = next.map((c) => {
        const shouldAdd = collectionIds.includes(c._id);
        const alreadyHas = c.items.some((i) => i.productId === item.productId);
        if (shouldAdd && !alreadyHas) {
          return { ...c, items: [...c.items, wishlistItem] };
        }
        return c;
      });

      persist(next);

      const savedNames: string[] = [];
      for (const id of collectionIds) {
        const col = next.find((c) => c._id === id);
        if (col) savedNames.push(col.name);
      }
      if (newListName?.trim()) savedNames.push(newListName.trim());

      toast.success(
        savedNames.length === 1
          ? `Saved to "${savedNames[0]}"`
          : `Saved to ${savedNames.length} wishlists`,
      );
      closeSelectModal();
    },
    [collections, persist, closeSelectModal, requireAuth],
  );

  const createCollection = useCallback(
    async (name: string) => {
      if (!requireAuth()) return null;
      const trimmed = name.trim();
      if (!trimmed) return null;

      const newCol: WishlistCollection = {
        _id: `wl-${Date.now()}`,
        name: trimmed,
        isDefault: false,
        items: [],
      };
      persist([...collections, newCol]);
      return newCol;
    },
    [collections, persist, requireAuth],
  );

  const deleteCollection = useCallback(
    async (collectionId: string) => {
      if (!requireAuth()) return;
      const target = collections.find((c) => c._id === collectionId);
      if (!target || target.isDefault) return;

      const next = collections.filter((c) => c._id !== collectionId);
      persist(next.length > 0 ? next : defaultCollections());
      setActiveCollectionId((current) =>
        current === collectionId ? getDefaultCollectionId() : current,
      );
      toast.success(`"${target.name}" deleted`);
    },
    [collections, persist, requireAuth, getDefaultCollectionId],
  );

  return (
    <WishlistContext.Provider
      value={{
        collections,
        items,
        isOpen,
        setIsOpen: setIsOpenSafe,
        activeCollectionId,
        setActiveCollectionId,
        isLoading: false,
        totalItemCount: items.length,
        isInWishlist,
        toggleWishlist,
        getCollectionsForProduct: (productId) =>
          collections.filter((c) => c.items.some((i) => i.productId === productId)),
        openSelectModal,
        closeSelectModal,
        selectModalOpen,
        pendingItem,
        addToCollections,
        removeFromAllCollections,
        removeFromCollection,
        createCollection,
        deleteCollection,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
