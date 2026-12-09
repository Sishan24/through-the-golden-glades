import mongoose, { Document, Schema, Types } from 'mongoose';

// One row per "Buy on Amazon" click. This is how the site measures buying interest,
// because Amazon does not share order data with outside websites.
export interface IProductClick extends Document {
  product: Types.ObjectId;
  source: string; // page the click came from, e.g. "shop", "book", "home"
  createdAt: Date;
}

const ProductClickSchema = new Schema<IProductClick>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    source: { type: String, default: 'shop', trim: true, maxlength: 40 }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

ProductClickSchema.index({ createdAt: -1 });

export const ProductClick = mongoose.model<IProductClick>('ProductClick', ProductClickSchema);
