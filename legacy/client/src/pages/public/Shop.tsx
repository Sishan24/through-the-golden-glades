import React, { useEffect, useState } from 'react';
import { ShoppingBag, ExternalLink, BookOpen } from 'lucide-react';
import api from '../../api/client';
import { IProduct } from '../../types';

const CATEGORIES: { value: string; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'book', label: 'Books' },
  { value: 'signed', label: 'Signed copies' },
  { value: 'merch', label: 'Merchandise' }
];

export const Shop: React.FC = () => {
  const [products, setProducts] = useState<IProduct[]>([]);
  const [category, setCategory] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setFailed(false);
      try {
        const res = await api.get(`/products?category=${category}`);
        setProducts(res.data?.data || []);
      } catch (err) {
        console.error('Error loading shop:', err);
        setFailed(true);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [category]);

  const buyOnAmazon = (product: IProduct) => {
    // Open Amazon right away so pop-up blockers allow it, then record the click
    window.open(product.amazonUrl, '_blank', 'noopener,noreferrer');
    api.post(`/products/${product.slug}/click`, { source: 'shop' }).catch(() => {});
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs uppercase tracking-[0.25em] text-forest font-semibold block">
          Books &bull; Signed Copies &bull; Keepsakes
        </span>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-burgundy tracking-tight">
          The Shop
        </h1>
        <p className="font-reading text-base sm:text-lg text-charcoal/80 italic leading-relaxed">
          Take the stories home. Every purchase is completed securely on Amazon.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`px-4 py-2 text-sm rounded-full border transition-colors ${
              category === c.value
                ? 'bg-burgundy text-ivory border-burgundy'
                : 'border-brass/50 text-charcoal hover:border-burgundy hover:text-burgundy'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="text-center text-charcoal/60 font-reading italic">Opening the shop...</p>
      ) : failed ? (
        <p className="text-center text-burgundy font-reading">
          The shop could not be loaded right now. Please try again in a moment.
        </p>
      ) : products.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <ShoppingBag className="mx-auto text-brass" size={36} />
          <p className="font-reading text-charcoal/70 italic">Nothing on the shelves here yet. Please check back soon.</p>
        </div>
      ) : (
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <article key={p._id} className="paper-card deckled-shadow rounded-lg overflow-hidden flex flex-col">
              <div className="aspect-[4/5] bg-parchment/60 flex items-center justify-center">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <BookOpen className="text-brass" size={48} />
                )}
              </div>
              <div className="p-5 flex flex-col flex-1 gap-3">
                {p.featured && (
                  <span className="text-[10px] uppercase tracking-widest text-forest font-semibold">Featured</span>
                )}
                <h2 className="font-display text-2xl font-bold text-burgundy leading-tight">{p.title}</h2>
                {p.description && (
                  <p className="font-reading text-sm text-charcoal/80 leading-relaxed flex-1">{p.description}</p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="font-display text-xl text-charcoal">{p.priceDisplay || ''}</span>
                  <button
                    onClick={() => buyOnAmazon(p)}
                    className="inline-flex items-center gap-2 bg-burgundy text-ivory px-4 py-2 rounded-md text-sm font-medium hover:bg-burgundy-dark transition-colors"
                  >
                    Buy on Amazon <ExternalLink size={14} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
