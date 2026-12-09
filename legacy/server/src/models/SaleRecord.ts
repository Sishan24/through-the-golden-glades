import mongoose, { Document, Schema, Types } from 'mongoose';

// Orders the author logs by hand from her Amazon Seller / Author Central reports.
export interface ISaleRecord extends Document {
  product: Types.ObjectId;
  quantity: number;
  amount: number; // total revenue for this entry, in rupees
  date: Date;
  note?: string;
  createdAt: Date;
}

const SaleRecordSchema = new Schema<ISaleRecord>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    amount: { type: Number, required: true, min: 0, default: 0 },
    date: { type: Date, required: true, default: Date.now },
    note: { type: String, trim: true, maxlength: 200 }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const SaleRecord = mongoose.model<ISaleRecord>('SaleRecord', SaleRecordSchema);
