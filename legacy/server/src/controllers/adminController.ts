import { Response } from 'express';
import { Book } from '../models/Book.js';
import { Character } from '../models/Character.js';
import { JournalPost } from '../models/JournalPost.js';
import { ReaderLetter } from '../models/ReaderLetter.js';
import { Event } from '../models/Event.js';
import { Testimonial } from '../models/Testimonial.js';
import { Product } from '../models/Product.js';
import { ProductClick } from '../models/ProductClick.js';
import { SaleRecord } from '../models/SaleRecord.js';
import { AuthRequest } from '../middleware/auth.js';

export const adminController = {
  async getDashboardStats(_req: AuthRequest, res: Response): Promise<void> {
    try {
      const [
        totalBooks,
        publishedBooks,
        wipBooks,
        totalCharacters,
        totalPosts,
        draftPosts,
        pendingLetters,
        totalLetters,
        upcomingEvents,
        totalTestimonials,
        recentPendingLetters,
        recentPosts
      ] = await Promise.all([
        Book.countDocuments(),
        Book.countDocuments({ status: 'published' }),
        Book.countDocuments({ status: 'work_in_progress' }),
        Character.countDocuments(),
        JournalPost.countDocuments(),
        JournalPost.countDocuments({ status: 'draft' }),
        ReaderLetter.countDocuments({ status: 'pending' }),
        ReaderLetter.countDocuments(),
        Event.countDocuments({ status: 'upcoming', date: { $gte: new Date() } }),
        Testimonial.countDocuments(),
        ReaderLetter.find({ status: 'pending' }).sort({ createdAt: -1 }).limit(5),
        JournalPost.find().sort({ createdAt: -1 }).limit(5).select('title slug status category publishedAt views')
      ]);

      res.status(200).json({
        success: true,
        data: {
          metrics: {
            totalBooks,
            publishedBooks,
            wipBooks,
            totalCharacters,
            totalPosts,
            draftPosts,
            pendingLetters,
            totalLetters,
            upcomingEvents,
            totalTestimonials
          },
          recentPendingLetters,
          recentPosts
        }
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Error fetching dashboard metrics.' });
    }
  },

  async getShopAnalytics(req: AuthRequest, res: Response): Promise<void> {
    try {
      const days = Math.min(Math.max(parseInt(String(req.query.days), 10) || 30, 7), 365);
      const since = new Date();
      since.setHours(0, 0, 0, 0);
      since.setDate(since.getDate() - (days - 1));

      const [clickDaily, clickByProduct, clickBySource, saleByProduct, saleTotals, products] = await Promise.all([
        ProductClick.aggregate([
          { $match: { createdAt: { $gte: since } } },
          { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, clicks: { $sum: 1 } } }
        ]),
        ProductClick.aggregate([
          { $match: { createdAt: { $gte: since } } },
          { $group: { _id: '$product', clicks: { $sum: 1 } } }
        ]),
        ProductClick.aggregate([
          { $match: { createdAt: { $gte: since } } },
          { $group: { _id: '$source', clicks: { $sum: 1 } } },
          { $sort: { clicks: -1 } }
        ]),
        SaleRecord.aggregate([
          { $match: { date: { $gte: since } } },
          { $group: { _id: '$product', units: { $sum: '$quantity' }, revenue: { $sum: '$amount' } } }
        ]),
        SaleRecord.aggregate([
          { $match: { date: { $gte: since } } },
          { $group: { _id: null, units: { $sum: '$quantity' }, revenue: { $sum: '$amount' }, entries: { $sum: 1 } } }
        ]),
        Product.find().select('title slug active clickCount')
      ]);

      // Fill every day in the range so the chart has no gaps
      const dailyMap = new Map<string, number>(clickDaily.map((d: any) => [d._id, d.clicks]));
      const daily: { date: string; clicks: number }[] = [];
      for (let i = 0; i < days; i++) {
        const d = new Date(since);
        d.setDate(since.getDate() + i);
        const key = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
        daily.push({ date: key, clicks: dailyMap.get(key) || 0 });
      }

      const clickMap = new Map<string, number>(clickByProduct.map((c: any) => [String(c._id), c.clicks]));
      const saleMap = new Map<string, { units: number; revenue: number }>(
        saleByProduct.map((s: any) => [String(s._id), { units: s.units, revenue: s.revenue }])
      );

      const perProduct = products
        .map((p) => {
          const clicks = clickMap.get(String(p._id)) || 0;
          const sales = saleMap.get(String(p._id)) || { units: 0, revenue: 0 };
          return {
            id: p._id,
            title: p.title,
            slug: p.slug,
            active: p.active,
            clicks,
            allTimeClicks: p.clickCount,
            units: sales.units,
            revenue: sales.revenue,
            // units sold per 100 clicks; only meaningful when there are clicks
            conversionPer100: clicks > 0 ? Math.round((sales.units / clicks) * 1000) / 10 : null
          };
        })
        .sort((a, b) => b.clicks - a.clicks);

      const totalClicks = daily.reduce((sum, d) => sum + d.clicks, 0);
      const totals = saleTotals[0] || { units: 0, revenue: 0, entries: 0 };

      res.status(200).json({
        success: true,
        data: {
          days,
          totals: {
            clicks: totalClicks,
            units: totals.units,
            revenue: totals.revenue,
            products: products.length,
            activeProducts: products.filter((p) => p.active).length
          },
          daily,
          perProduct,
          sources: clickBySource.map((s: any) => ({ source: s._id, clicks: s.clicks }))
        }
      });
    } catch (err: any) {
      res.status(500).json({ message: err.message || 'Error building shop analytics.' });
    }
  }
};
