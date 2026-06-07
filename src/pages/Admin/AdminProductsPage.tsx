import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Loader2, Package, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteAdminProduct,
  fetchAdminProducts,
  setAdminProductActive,
  updateAdminProductStock,
  type AdminProductRow,
} from "@/lib/adminApi";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AdminProductsPage() {
  const [rows, setRows] = useState<AdminProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [stockRow, setStockRow] = useState<AdminProductRow | null>(null);
  const [stockAction, setStockAction] = useState<"increase" | "decrease" | "set">("increase");
  const [stockQty, setStockQty] = useState("1");
  const [stockSaving, setStockSaving] = useState(false);
  const { refreshCatalog } = useCatalog();

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { rows, seeded } = await fetchAdminProducts(true);
      setRows(rows);
      if (seeded) {
        toast.success(`Imported ${rows.length} products into MongoDB`);
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to load products";
      setLoadError(message);
      setRows([]);
      toast.error(message);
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

  const toggleActive = async (row: AdminProductRow) => {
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

  const saveStock = async () => {
    if (!stockRow) return;
    const quantity = Number(stockQty);
    if (Number.isNaN(quantity) || quantity < 0) {
      toast.error("Enter a valid quantity");
      return;
    }
    setStockSaving(true);
    try {
      await updateAdminProductStock(stockRow._id, stockAction, quantity);
      toast.success("Stock updated");
      setStockRow(null);
      await load();
      await refreshCatalog();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Stock update failed");
    } finally {
      setStockSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className={ADMIN_HEADING}>Products</h1>
          <p className={ADMIN_SUBHEADING}>Manage catalog and real-time inventory</p>
        </div>
        <Link to="/admin/products/new" className={ADMIN_BTN_PRIMARY}>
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

      {loadError ? (
        <p className="text-sm text-destructive rounded-xl border border-destructive/20 bg-destructive/5 px-4 py-3">
          {loadError}
        </p>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-border/60 bg-card px-6 py-12 text-center">
          <p className="font-body text-muted-foreground">
            {rows.length === 0
              ? "No products in the database yet. Refresh after the server seeds the catalog from public/products."
              : "No products match your search."}
          </p>
          {rows.length === 0 ? (
            <button type="button" onClick={() => void load()} className={`mt-4 ${ADMIN_BTN_PRIMARY}`}>
              Refresh products
            </button>
          ) : null}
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
          {filtered.map((row) => {
            const available = row.availableStock;
            return (
              <div key={row._id} className={ADMIN_CARD}>
                <img
                  src={resolveMediaUrl(row.image) || "/placeholder.jpg"}
                  alt={row.name}
                  className="w-full h-36 object-cover rounded-lg bg-muted"
                />
                <div className="mt-3">
                  <p className="font-semibold text-foreground line-clamp-1">{row.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    #{row.productId} · {row.category}
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-1 text-[10px] uppercase tracking-wide">
                    <div className="rounded-lg bg-muted/60 px-2 py-1.5 text-center">
                      <p className="text-muted-foreground">Stock</p>
                      <p className="font-bold text-foreground">{row.stock}</p>
                    </div>
                    <div className="rounded-lg bg-muted/60 px-2 py-1.5 text-center">
                      <p className="text-muted-foreground">Reserved</p>
                      <p className="font-bold text-foreground">{row.reservedStock || 0}</p>
                    </div>
                    <div className="rounded-lg bg-primary/10 px-2 py-1.5 text-center">
                      <p className="text-primary/70">Available</p>
                      <p className="font-bold text-primary">{available}</p>
                    </div>
                  </div>
                  <p className="text-sm text-primary mt-2">
                    ₹{(row.salePrice ?? row.price).toLocaleString("en-IN")}
                    {!row.isActive ? (
                      <span className="ml-2 text-destructive text-xs">Hidden</span>
                    ) : null}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStockRow(row);
                      setStockAction("increase");
                      setStockQty("1");
                    }}
                    className={`${ADMIN_BTN_GHOST} text-xs py-1.5`}
                  >
                    <Package className="w-3.5 h-3.5" /> Stock
                  </button>
                  <Link
                    to={`/admin/products/edit/${row._id}`}
                    className={`${ADMIN_BTN_GHOST} text-xs py-1.5`}
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleActive(row)}
                    className={`${ADMIN_BTN_GHOST} text-xs py-1.5`}
                  >
                    {row.isActive ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {row.isActive ? "Hide" : "Restore"}
                  </button>
                  <button
                    type="button"
                    onClick={() => hardDelete(row._id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/5"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={!!stockRow} onOpenChange={() => setStockRow(null)}>
        <DialogContent className="bg-card border-border max-w-sm">
          {stockRow ? (
            <>
              <DialogHeader>
                <DialogTitle>Manage stock — {stockRow.name}</DialogTitle>
              </DialogHeader>
              <p className="text-xs text-muted-foreground">
                Current: {stockRow.stock} · Reserved: {stockRow.reservedStock || 0} · Available:{" "}
                {stockRow.availableStock ?? stockRow.stock}
              </p>
              <label className="block mt-3">
                <span className="text-xs text-muted-foreground">Action</span>
                <select
                  value={stockAction}
                  onChange={(e) => setStockAction(e.target.value as typeof stockAction)}
                  className={`${ADMIN_INPUT} mt-1`}
                >
                  <option value="increase">Increase stock</option>
                  <option value="decrease">Decrease stock</option>
                  <option value="set">Set stock manually</option>
                </select>
              </label>
              <label className="block mt-3">
                <span className="text-xs text-muted-foreground">Quantity</span>
                <input
                  type="number"
                  min={0}
                  value={stockQty}
                  onChange={(e) => setStockQty(e.target.value)}
                  className={`${ADMIN_INPUT} mt-1`}
                />
              </label>
              <button
                type="button"
                onClick={saveStock}
                disabled={stockSaving}
                className={`mt-4 w-full ${ADMIN_BTN_PRIMARY}`}
              >
                {stockSaving ? "Saving..." : "Update stock"}
              </button>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
