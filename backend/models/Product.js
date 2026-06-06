const mongoose = require("mongoose");
const { normalizeProductImages, syncLegacyImageFields } = require("../lib/productImages");

const ProductImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    label: { type: String, default: "Front", trim: true },
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    productId: { type: Number, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0 },
    originalPrice: { type: Number, min: 0 },
    category: { type: String, required: true, index: true, trim: true },
    subcategory: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    images: { type: [ProductImageSchema], default: [] },
    image: { type: String, default: "" },
    galleryImages: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: "", trim: true },
    tags: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    inStock: { type: Boolean, default: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

ProductSchema.pre("save", function syncImages(next) {
  const normalized = normalizeProductImages({
    images: this.images,
    image: this.image,
    galleryImages: this.galleryImages,
  });
  const synced = syncLegacyImageFields(normalized);
  this.images = synced.images;
  this.image = synced.image;
  this.galleryImages = synced.galleryImages;
  next();
});

module.exports = mongoose.models.Product || mongoose.model("Product", ProductSchema);
