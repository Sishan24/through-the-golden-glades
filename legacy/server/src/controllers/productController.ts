import { Request, Response } from 'express';
import slugify from 'slugify';
import { Product } from '../models/Product.js';
import { ProductClick } from '../models/ProductClick.js';
import { SaleRecord } from '../models/SaleRecord.js';

const isHttpUrl = (value: unknown): value is string => {
  if (typeof value !== 'string') return false;
  try {
    const u = new URL(value);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
};

const uniqueSlug = async (title: string, ignoreId?: string): Promise<string> => {
  const base = slugify(title, { lower: true, strict: true }) || 'product';
  let slug = base;
  let n = 1;
  while (await Product.findOne({ slug, ...(ignoreId ? { _id: { $ne: ignoreId } } : {}) })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
};

export const productController = {
  // Public: active products
  async getProducts(req: Request, res: Response): Promise<void> {
    try {
      const { category, featured } = req.query;
      const query: any = { active: true };
      if (category && category !== 'all') query.category = category;
      if (featured === 'true') query.featured = true;

      const products = await Product.find(query)
        .select('-clickCount')
        .sort({ featured: -1, createdAt: -1 });
      res.status(200).json({ success: true, count: products.length, data: products });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Error loading the shop.' });
    }
  },

  // Public: record a "Buy on Amazon" click and return the destination
  async trackClick(req: Request, res: Response): Promise<void> {
    try {
      const product = await Product.findOne({ slug: req.params.slug, active: true });
      if (!product) {
        res.status(404).json({ message: 'Product not found.' });
        return;
      }
      const source = String(req.body?.source || 'shop').slice(0, 40);
      await Promise.all([
        ProductClick.create({ product: product._id, source }),
        Product.updateOne({ _id: product._id }, { $inc: { clickCount: 1 } })
      ]);
      res.status(200).json({ success: true, url: product.amazonUrl });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Could not record click.' });
    }
  },

  // Admin: all products (including hidden)
  async getAllProducts(_req: Request, res: Response): Promise<void> {
    try {
      const products = await Product.find().sort({ createdAt: -1 });
      res.status(200).json({ success: true, count: products.length, data: products });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Error loading products.' });
    }
  },

  async createProduct(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, category, imageUrl, priceDisplay, amazonUrl, featured, active } = req.body;
      if (!title || !String(title).trim()) {
        res.status(400).json({ message: 'A title is required.' });
        return;
      }
      if (!isHttpUrl(amazonUrl)) {
        res.status(400).json({ message: 'A valid Amazon link (starting with https://) is required.' });
        return;
      }
      const product = await Product.create({
        title: String(title).trim(),
        slug: await uniqueSlug(String(title)),
        description,
        category,
        imageUrl,
        priceDisplay,
        amazonUrl: amazonUrl.trim(),
        featured: Boolean(featured),
        active: active === undefined ? true : Boolean(active)
      });
      res.status(201).json({ success: true, data: product });
    } catch (err: any) {
      res.status(400).json({ message: err.message || 'Could not create product.' });
    }
  },

  async updateProduct(req: Request, res: Response): Promise<void> {
    try {
      const { title, description, category, imageUrl, priceDisplay, amazonUrl, featured, active } = req.body;
      const product = await Product.findById(req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found.' });
        return;
      }
      if (amazonUrl !== undefined && !isHttpUrl(amazonUrl)) {
        res.status(400).json({ message: 'A valid Amazon link (starting with https://) is required.' });
        return;
      }
      if (title !== undefined && String(title).trim() && String(title).trim() !== product.title) {
        product.title = String(title).trim();
        product.slug = await uniqueSlug(product.title, String(product._id));
      }
      if (description !== undefined) product.description = description;
      if (category !== undefined) product.category = category;
      if (imageUrl !== undefined) product.imageUrl = imageUrl;
      if (priceDisplay !== undefined) product.priceDisplay = priceDisplay;
      if (amazonUrl !== undefined) product.amazonUrl = amazonUrl.trim();
      if (featured !== undefined) product.featured = Boolean(featured);
      if (active !== undefined) product.active = Boolean(active);
      await product.save();
      res.status(200).json({ success: true, data: product });
    } catch (err: any) {
      res.status(400).json({ message: err.message || 'Could not update product.' });
    }
  },

  async deleteProduct(req: Request, res: Response): Promise<void> {
    try {
      const product = await Product.findByIdAndDelete(req.params.id);
      if (!product) {
        res.status(404).json({ message: 'Product not found.' });
        return;
      }
      await Promise.all([
        ProductClick.deleteMany({ product: product._id }),
        SaleRecord.deleteMany({ product: product._id })
      ]);
      res.status(200).json({ success: true, message: 'Product removed.' });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Could not delete product.' });
    }
  }
};
