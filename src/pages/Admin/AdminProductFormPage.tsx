import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  createAdminProduct,
  fetchAdminProduct,
  updateAdminProduct,
  uploadProductImage,
} from "@/lib/adminApi";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_CARD,
  ADMIN_HEADING,
  ADMIN_INPUT,
  ADMIN_LOADER,
  ADMIN_SUBHEADING,
  ADMIN_TEXT_LABEL,
  resolveMediaUrl,
} from "@/lib/adminUi";
import { useCatalog } from "@/context/CatalogContext";

const empty = {
  name: "",
  category: "",
  subcategory: "",
  price: "",
  salePrice: "",
  originalPrice: "",
  shortDescription: "",
  description: "",
  image: "",
  galleryImages: [] as string[],
  stock: "0",
  sku: "",
  tags: "",
  isFeatured: false,
  isTrending: false,
  isBestSeller: false,
  isActive: true,
};

export default function AdminProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { refreshCatalog } = useCatalog();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchAdminProduct(id)
      .then((raw) => {
        const p = raw as Record<string, unknown>;
        setForm({
          name: String(p.name || ""),
          category: String(p.category || ""),
          subcategory: String(p.subcategory || ""),
          price: String(p.price ?? ""),
          salePrice: p.salePrice != null ? String(p.salePrice) : "",
          originalPrice: p.originalPrice != null ? String(p.originalPrice) : "",
          shortDescription: String(p.shortDescription || ""),
          description: String(p.description || ""),
          image: String(p.image || ""),
          galleryImages: Array.isArray(p.galleryImages) ? (p.galleryImages as string[]) : [],
          stock: String(p.stock ?? 0),
          sku: String(p.sku || ""),
          tags: Array.isArray(p.tags) ? (p.tags as string[]).join(", ") : "",
          isFeatured: Boolean(p.isFeatured),
          isTrending: Boolean(p.isTrending),
          isBestSeller: Boolean(p.isBestSeller),
          isActive: p.isActive !== false,
        });
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : "Load failed"))
      .finally(() => setLoading(false));
  }, [id]);

  const uploadImage = async (file: File, gallery = false) => {
    setUploading(true);
    try {
      const url = await uploadProductImage(file);
      if (gallery) {
        setForm((f) => ({ ...f, galleryImages: [...f.galleryImages, url] }));
      } else {
        setForm((f) => ({ ...f, image: url }));
      }
      toast.success("Image uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        salePrice: form.salePrice ? Number(form.salePrice) : undefined,
        originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
        stock: Number(form.stock),
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      };
      if (isEdit && id) {
        await updateAdminProduct(id, payload);
        toast.success("Product updated");
      } else {
        await createAdminProduct(payload);
        toast.success("Product created");
      }
      await refreshCatalog();
      navigate("/admin/products");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Loader2 className={`w-8 h-8 animate-spin ${ADMIN_LOADER}`} />
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className={ADMIN_HEADING}>{isEdit ? "Edit product" : "New product"}</h1>
        <Link to="/admin/products" className="text-sm text-[#8b1a1a] hover:underline font-body">
          Back to list
        </Link>
      </div>

      <form onSubmit={submit} className={`${ADMIN_CARD} space-y-4`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={ADMIN_TEXT_LABEL}>Name *</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_TEXT_LABEL}>Category slug *</span>
            <input
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="e.g. home-decor, lamps, temples"
              className={`${ADMIN_INPUT} mt-1`}
            />
            <p className={ADMIN_SUBHEADING}>Must match storefront category path (e.g. /categories/lamps)</p>
          </label>
          <label className="block">
            <span className={ADMIN_TEXT_LABEL}>Subcategory slug</span>
            <input
              value={form.subcategory}
              onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
              placeholder="e.g. table-lamps"
              className={`${ADMIN_INPUT} mt-1`}
            />
          </label>
          <label className="block">
            <span className={ADMIN_TEXT_LABEL}>Price *</span>
            <input required type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_TEXT_LABEL}>Sale price</span>
            <input type="number" min={0} value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_TEXT_LABEL}>Stock</span>
            <input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_TEXT_LABEL}>SKU</span>
            <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
        </div>

        <label className="block">
          <span className={ADMIN_TEXT_LABEL}>Short description</span>
          <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
        </label>
        <label className="block">
          <span className={ADMIN_TEXT_LABEL}>Description</span>
          <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${ADMIN_INPUT} mt-1 min-h-[100px]`} />
        </label>
        <label className="block">
          <span className={ADMIN_TEXT_LABEL}>Tags (comma separated)</span>
          <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
        </label>

        <div className="flex flex-wrap gap-4 text-sm text-[#4A2511] font-body">
          {(["isFeatured", "isTrending", "isBestSeller", "isActive"] as const).map((key) => (
            <label key={key} className="inline-flex items-center gap-2">
              <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
              {key.replace("is", "")}
            </label>
          ))}
        </div>

        <div>
          <p className={`${ADMIN_TEXT_LABEL} mb-2`}>Main image</p>
          {form.image ? (
            <img src={resolveMediaUrl(form.image)} alt="" className="h-32 rounded-lg object-cover mb-2" />
          ) : null}
          <input type="file" accept="image/*" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0])} />
        </div>

        <div>
          <p className={`${ADMIN_TEXT_LABEL} mb-2`}>Gallery</p>
          <div className="flex flex-wrap gap-2 mb-2">
            {form.galleryImages.map((url) => (
              <img key={url} src={resolveMediaUrl(url)} alt="" className="h-16 w-16 object-cover rounded" />
            ))}
          </div>
          <input type="file" accept="image/*" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadImage(e.target.files[0], true)} />
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className={`${ADMIN_BTN_PRIMARY} disabled:opacity-60`}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {isEdit ? "Save changes" : "Create product"}
        </button>
      </form>
    </div>
  );
}
