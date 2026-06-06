import mongoose, { Schema, Document } from 'mongoose';
import type { ProductImageItem } from '../lib/productImages';
import { normalizeProductImages, syncLegacyImageFields } from '../lib/productImages';
import { defineModel } from '../lib/defineModel';

export interface IProduct extends Document {
  productId: number;
  slug: string;
  name: string;
  price: number;
  salePrice?: number;
  originalPrice?: number;
  category: string;
  subcategory: string;
  description: string;
  shortDescription: string;
  images: ProductImageItem[];
  /** @deprecated Synced from images[0].url for backward compatibility. */
  image: string;
  /** @deprecated Synced from images.slice(1) for backward compatibility. */
  galleryImages: string[];
  stock: number;
  reservedStock: number;
  availableStock: number;
  sku: string;
  tags: string[];
  isFeatured: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  inStock: boolean;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductImageSchema = new Schema(
  {
    url: { type: String, required: true, trim: true },
    label: { type: String, default: 'Front', trim: true },
  },
  { _id: false },
);

const ProductSchema = new Schema<IProduct>(
  {
    productId: { type: Number, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    salePrice: { type: Number, min: 0 },
    originalPrice: { type: Number, min: 0 },
    category: { type: String, required: true, index: true, trim: true },
    subcategory: { type: String, default: '', trim: true },
    description: { type: String, default: '' },
    shortDescription: { type: String, default: '' },
    images: { type: [ProductImageSchema], default: [] },
    image: { type: String, default: '' },
    galleryImages: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: 0 },
    reservedStock: { type: Number, default: 0, min: 0 },
    availableStock: { type: Number, default: 0, min: 0 },
    sku: { type: String, default: '', trim: true },
    tags: { type: [String], default: [] },
    isFeatured: { type: Boolean, default: false, index: true },
    isTrending: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    inStock: { type: Boolean, default: true },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);

ProductSchema.pre('save', function syncImages(next) {
  const doc = this as IProduct;
  const normalized = normalizeProductImages({
    images: doc.images,
    image: doc.image,
    galleryImages: doc.galleryImages,
  });
  const synced = syncLegacyImageFields(normalized);
  doc.images = synced.images;
  doc.image = synced.image;
  doc.galleryImages = synced.galleryImages;

  const reserved = Math.max(0, Number(doc.reservedStock) || 0);
  const stock = Math.max(0, Number(doc.stock) || 0);
  doc.reservedStock = reserved;
  doc.stock = stock;
  doc.availableStock = Math.max(0, stock - reserved);
  doc.inStock = doc.availableStock > 0;

  next();
});

const Product = defineModel<IProduct>('Product', ProductSchema);

export default Product;
