const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { normalizeProductImages, syncLegacyImageFields } = require("../lib/productImages");

const router = express.Router();

const dbReady = () => mongoose.connection.readyState === 1;

function inventoryFromStock(stock) {
  const available = Math.max(0, Number(stock) || 0);
  return {
    stock: available,
    availableStock: available,
    inStock: available > 0,
    isSoldOut: available <= 0,
  };
}

function toPublicProduct(p) {
  const salePrice = p.salePrice;
  const price = Number(p.price) || 0;
  const effectivePrice = salePrice != null && salePrice > 0 ? salePrice : price;
  let badge;
  if (p.isBestSeller) badge = "Best Seller";
  else if (p.isTrending) badge = "Trending";
  else if (p.isFeatured) badge = "New";

  const synced = syncLegacyImageFields(
    normalizeProductImages({
      images: p.images,
      image: p.image,
      galleryImages: p.galleryImages,
    })
  );

  const inventory = inventoryFromStock(p.stock);
  const active = p.isActive !== false;

  return {
    id: p.productId,
    _id: p._id,
    slug: p.slug,
    name: p.name,
    price: effectivePrice,
    originalPrice: p.originalPrice || (salePrice ? price : undefined),
    category: p.category,
    subcategory: p.subcategory,
    image: synced.image,
    images: synced.images,
    galleryImages: synced.galleryImages,
    description: p.description || p.shortDescription,
    shortDescription: p.shortDescription,
    rating: p.rating ?? 4.5,
    reviewCount: p.reviewCount ?? 0,
    badge,
    ...inventory,
    inStock: active && inventory.inStock,
    isSoldOut: !active || inventory.isSoldOut,
    isActive: active,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
    isBestSeller: p.isBestSeller,
    tags: p.tags,
    sku: p.sku,
  };
}

router.get("/", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable", data: [] });
    }

    const filter = { isActive: true };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.featured === "true") filter.isFeatured = true;
    if (req.query.trending === "true") filter.isTrending = true;
    if (req.query.bestSeller === "true") filter.isBestSeller = true;

    const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
    const data = products
      .map((p) => {
        try {
          return toPublicProduct(p);
        } catch (mapErr) {
          console.error("[products] serialize failed", p._id, p.slug, mapErr);
          return null;
        }
      })
      .filter(Boolean);
    return res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Products list error:", error);
    return res.status(500).json({ success: false, message: error.message, data: [] });
  }
});

router.get("/featured", async (_req, res) => {
  try {
    if (!dbReady()) return res.json({ success: true, data: [] });
    const products = await Product.find({ isActive: true, isFeatured: true })
      .sort({ createdAt: -1 })
      .limit(24)
      .lean();
    return res.json({ success: true, data: products.map((p) => toPublicProduct(p)) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message, data: [] });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!dbReady()) {
      return res.status(503).json({ success: false, message: "Database unavailable" });
    }

    const idParam = req.params.id;
    const numericId = Number(idParam);
    const orClauses = [{ slug: idParam }];
    if (Number.isFinite(numericId)) orClauses.unshift({ productId: numericId });
    if (/^[a-f0-9]{24}$/i.test(idParam)) orClauses.push({ _id: idParam });

    const product = await Product.findOne({ isActive: true, $or: orClauses }).lean();
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    return res.json({ success: true, data: toPublicProduct(product) });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
