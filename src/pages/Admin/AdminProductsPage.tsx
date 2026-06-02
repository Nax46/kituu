import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAdminProduct, fetchAdminProducts, setAdminProductActive } from "@/lib/adminApi";
import {
  ADMIN_BTN_GHOST,
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_SUBHEADING,
  resolveMediaUrl,
} from "@/lib/adminUi";
import { useCatalog } from "@/context/CatalogContext";

interface ProductRow {
  _id: string;
  productId: number;
  name: string;
  category: string;
  price: number;
  salePrice?: number;
  stock: number;
  image: string;
  isActive: boolean;
}

export default function AdminProductsPage() {
  const [rows, setRows] = useState<ProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const { refreshCatalog } = useCatalog();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchAdminProducts(true);
      setRows(data as ProductRow[]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        String(r.productId).includes(q),
    );
  }, [query, rows]);

  const toggleActive = async (row: ProductRow) => {
    try {
      await setAdminProductActive(row._id, !row.isActive);
      toast.success(row.isActive ? "Product hidden" : "Product restored");
      await load();
      await refreshCatalog();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Update failed");
    }
  };

  const hardDelete = async (id: string) => {
    if (!confirm("Permanently delete this product?")) return;
    try {
      await deleteAdminProduct(id, true);
      toast.success("Product deleted");
      await load();
      await refreshCatalog();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={ADMIN_HEADING}>Products</h1>
          <p className={ADMIN_SUBHEADING}>Manage catalog — changes appear on the storefront immediately</p>
        </div>
        <Link
          to="/admin/products/new"
          className={ADMIN_BTN_PRIMARY}
        >
          <Plus className="w-4 h-4" /> Add product
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search products..."
          className={`${ADMIN_INPUT} pl-10`}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row) => (
            <div key={row._id} className={ADMIN_CARD}>
              <img
                src={resolveMediaUrl(row.image) || "/placeholder.jpg"}
                alt={row.name}
                className="w-full h-36 object-cover rounded-lg bg-[#F9F7F5]"
              />
              <div className="mt-3">
                <p className="font-semibold text-[#4A2511] line-clamp-1">{row.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  #{row.productId} · {row.category} · Stock {row.stock}
                </p>
                <p className="text-sm text-[#8b1a1a] mt-1 font-semibold">
                  ₹{(row.salePrice ?? row.price).toLocaleString("en-IN")}
                  {!row.isActive ? (
                    <span className="ml-2 text-red-600 text-xs font-normal">Hidden</span>
                className="w-full h-36 object-cover rounded-lg bg-muted"
              />
              <div className="mt-3">
                <p className="font-semibold text-foreground line-clamp-1">{row.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  #{row.productId} · {row.category} · Stock {row.stock}
                </p>
                <p className="text-sm text-primary mt-1">
                  ₹{(row.salePrice ?? row.price).toLocaleString("en-IN")}
                  {!row.isActive ? (
                    <span className="ml-2 text-destructive text-xs">Hidden</span>
                  ) : null}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  to={`/admin/products/edit/${row._id}`}
                  className={`text-xs ${ADMIN_BTN_GHOST}`}
                  className={`${ADMIN_BTN_GHOST} text-xs py-1.5`}
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </Link>
                <button
                  type="button"
                  onClick={() => toggleActive(row)}
                  className={`text-xs ${ADMIN_BTN_GHOST}`}
                  className={`${ADMIN_BTN_GHOST} text-xs py-1.5`}
                >
                  {row.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {row.isActive ? "Hide" : "Restore"}
                </button>
                <button
                  type="button"
                  onClick={() => hardDelete(row._id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700 hover:bg-red-100"
                  className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/5"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
