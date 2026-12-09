import { Request, Response } from 'express';
import { SaleRecord } from '../models/SaleRecord.js';
import { Product } from '../models/Product.js';

export const saleController = {
  async getSales(_req: Request, res: Response): Promise<void> {
    try {
      const sales = await SaleRecord.find()
        .populate('product', 'title slug')
        .sort({ date: -1, createdAt: -1 })
        .limit(200);
      res.status(200).json({ success: true, count: sales.length, data: sales });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Error loading sales.' });
    }
  },

  async createSale(req: Request, res: Response): Promise<void> {
    try {
      const { product, quantity, amount, date, note } = req.body;
      const qty = Number(quantity);
      const total = Number(amount);
      if (!product || !(await Product.exists({ _id: product }))) {
        res.status(400).json({ message: 'Choose a valid product.' });
        return;
      }
      if (!Number.isFinite(qty) || qty < 1 || !Number.isFinite(total) || total < 0) {
        res.status(400).json({ message: 'Quantity must be at least 1 and amount cannot be negative.' });
        return;
      }
      const sale = await SaleRecord.create({
        product,
        quantity: Math.floor(qty),
        amount: total,
        date: date ? new Date(date) : new Date(),
        note
      });
      const populated = await sale.populate('product', 'title slug');
      res.status(201).json({ success: true, data: populated });
    } catch (err: any) {
      res.status(400).json({ message: err.message || 'Could not log sale.' });
    }
  },

  async deleteSale(req: Request, res: Response): Promise<void> {
    try {
      const sale = await SaleRecord.findByIdAndDelete(req.params.id);
      if (!sale) {
        res.status(404).json({ message: 'Sale entry not found.' });
        return;
      }
      res.status(200).json({ success: true, message: 'Sale entry removed.' });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Could not delete entry.' });
    }
  }
};
