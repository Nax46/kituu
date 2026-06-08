import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Loader2, X } from "lucide-react";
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
  ADMIN_LABEL,
  ADMIN_SUBHEADING,
  resolveMediaUrl,
} from "@/lib/adminUi";
import { useCatalog } from "@/context/CatalogContext";
import {
  labeledImagesFromSlots,
  PRODUCT_IMAGE_SLOTS,
  resolveProductImages,
  slotsFromLabeledImages,
  type ProductImageSlotKey,
} from "@/lib/productImages";

const emptySlots = (): Record<ProductImageSlotKey, string> => ({
  front: "",
  left: "",
  right: "",
  back: "",
  detail: "",
});

const empty = {
  name: "",
  category: "",
  subcategory: "",
  price: "",
  salePrice: "",
  originalPrice: "",
  shortDescription: "",
  description: "",
  imageSlots: emptySlots(),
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
  const [uploadingSlot, setUploadingSlot] = useState<ProductImageSlotKey | null>(null);

  useEffect(() => {
    if (!id) return;
    fetchAdminProduct(id)
      .then((raw) => {
        const p = raw as Record<string, unknown>;
        const labeled = resolveProductImages({
          images: p.images,
          image: p.image != null ? String(p.image) : undefined,
          galleryImages: Array.isArray(p.galleryImages)
            ? (p.galleryImages as string[])
            : undefined,
        });

        setForm({
          name: String(p.name || ""),
          category: String(p.category || ""),
          subcategory: String(p.subcategory || ""),
          price: String(p.price ?? ""),
          salePrice: p.salePrice != null ? String(p.salePrice) : "",
          originalPrice: p.originalPrice != null ? String(p.originalPrice) : "",
          shortDescription: String(p.shortDescription || ""),
          description: String(p.description || ""),
          imageSlots: slotsFromLabeledImages(labeled),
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

  const uploadImage = async (file: File, slot: ProductImageSlotKey) => {
    setUploadingSlot(slot);
    try {
      const url = await uploadProductImage(file);
      setForm((f) => ({
        ...f,
        imageSlots: { ...f.imageSlots, [slot]: url },
      }));
      const label = PRODUCT_IMAGE_SLOTS.find((s) => s.key === slot)?.formLabel;
      toast.success(`${label ?? "Image"} uploaded`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploadingSlot(null);
    }
  };

  const clearSlot = (slot: ProductImageSlotKey) => {
    setForm((f) => ({
      ...f,
      imageSlots: { ...f.imageSlots, [slot]: "" },
    }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const images = labeledImagesFromSlots(form.imageSlots);
      const urls = images.map((i) => i.url);
      const payload = {
        name: form.name,
        category: form.category,
        subcategory: form.subcategory,
        price: Number(form.price),
        salePrice: form.salePrice ? Number(form.salePrice) : undefined,
        originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
        shortDescription: form.shortDescription,
        description: form.description,
        images,
        image: urls[0] || "",
        galleryImages: urls.slice(1),
        stock: Number(form.stock),
        sku: form.sku,
        tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
        isFeatured: form.isFeatured,
        isTrending: form.isTrending,
        isBestSeller: form.isBestSeller,
        isActive: form.isActive,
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
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const uploadedCount = labeledImagesFromSlots(form.imageSlots).length;

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className={ADMIN_HEADING}>{isEdit ? "Edit product" : "New product"}</h1>
        <Link to="/admin/products" className="text-sm text-[#8b1a1a] hover:underline font-body">
        <Link to="/admin/products" className="text-sm text-primary hover:underline">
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
            <span className={ADMIN_LABEL}>Name *</span>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_LABEL}>Category slug *</span>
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
            <span className={ADMIN_LABEL}>Subcategory slug</span>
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
            <span className={ADMIN_LABEL}>Price *</span>
            <input required type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_LABEL}>Sale price</span>
            <input type="number" min={0} value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_LABEL}>Stock</span>
            <input type="number" min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
          </label>
          <label className="block">
            <span className={ADMIN_LABEL}>SKU</span>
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
          <span className={ADMIN_LABEL}>Short description</span>
          <input value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
        </label>
        <label className="block">
          <span className={ADMIN_LABEL}>Description</span>
          <textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={`${ADMIN_INPUT} mt-1 min-h-[100px]`} />
        </label>
        <label className="block">
          <span className={ADMIN_LABEL}>Tags (comma separated)</span>
          <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className={`${ADMIN_INPUT} mt-1`} />
        </label>

        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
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
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className={ADMIN_LABEL}>Product images</p>
            <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
              {uploadedCount} uploaded
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {PRODUCT_IMAGE_SLOTS.map(({ key, formLabel, optional }) => {
              const url = form.imageSlots[key];
              const isUploading = uploadingSlot === key;
              return (
                <div key={key} className="rounded-xl border border-border/60 bg-muted/40 p-3">
                  <p className="mb-2 text-xs font-medium text-foreground">
                    {formLabel}
                    {optional ? (
                      <span className="ml-1 font-normal text-muted-foreground">(optional)</span>
                    ) : null}
                  </p>
                  {url ? (
                    <div className="relative mb-2 inline-block w-full">
                      <img
                        src={resolveMediaUrl(url)}
                        alt={formLabel}
                        className="h-28 w-full rounded-lg object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => clearSlot(key)}
                        className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                        aria-label={`Remove ${formLabel}`}
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="mb-2 flex h-28 items-center justify-center rounded-lg border border-dashed border-border text-[11px] text-muted-foreground">
                      No image
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-primary hover:underline">
                    {isUploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Uploading…
                      </>
                    ) : (
                      url ? "Replace image" : "Upload image"
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      disabled={isUploading || uploadingSlot !== null}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void uploadImage(file, key);
                        e.target.value = "";
                      }}
                    />
                  </label>
                </div>
              );
            })}
          </div>
          <p className={ADMIN_SUBHEADING}>
            Upload front, left, and right views at minimum. Back and detail shots are optional. Front is the primary thumbnail on the storefront.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving || uploading}
          className={`${ADMIN_BTN_PRIMARY} disabled:opacity-60`}
          disabled={saving || uploadingSlot !== null}
          className={`${ADMIN_BTN_PRIMARY} disabled:opacity-60 inline-flex items-center gap-2`}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          {isEdit ? "Save changes" : "Create product"}
        </button>
      </form>
    </div>
  );
}
