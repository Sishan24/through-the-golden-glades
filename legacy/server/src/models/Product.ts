import mongoose, { Document, Schema } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  slug: string;
  description: string;
  category: 'book' | 'signed' | 'merch' | 'other';
  imageUrl?: string;
  priceDisplay?: string; // shown on the card only, e.g. "₹399"
  amazonUrl: string;
  featured: boolean;
  active: boolean;
  clickCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: '' },
    category: { type: String, enum: ['book', 'signed', 'merch', 'other'], default: 'book' },
    imageUrl: { type: String },
    priceDisplay: { type: String, trim: true },
    amazonUrl: { type: String, required: true, trim: true },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    clickCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
