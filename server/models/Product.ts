import mongoose, { Schema, Document } from 'mongoose';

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
  image: string;
  galleryImages: string[];
  stock: number;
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
    image: { type: String, default: '' },
    galleryImages: { type: [String], default: [] },
    stock: { type: Number, default: 0, min: 0 },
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

const Product: mongoose.Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;
