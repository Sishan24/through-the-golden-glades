import React, { useEffect, useState } from 'react';
import { Trash2, Pencil, Eye, EyeOff } from 'lucide-react';
import api from '../../api/client';
import { IProduct, ISale } from '../../types';
import { useToast } from '../../context/ToastContext';

type FormState = {
  title: string;
  amazonUrl: string;
  priceDisplay: string;
  category: IProduct['category'];
  imageUrl: string;
  description: string;
  featured: boolean;
  active: boolean;
};

const emptyForm: FormState = {
  title: '',
  amazonUrl: '',
  priceDisplay: '',
  category: 'book',
  imageUrl: '',
  description: '',
  featured: false,
  active: true
};

const field = 'w-full border border-brass/50 rounded-md px-3 py-2 bg-white/70 focus:outline-none focus:border-burgundy text-sm';
const today = () => new Date().toISOString().slice(0, 10);

export const AdminShop: React.FC = () => {
  const { success, error } = useToast();
  const [tab, setTab] = useState<'products' | 'sales'>('products');
  const [products, setProducts] = useState<IProduct[]>([]);
  const [sales, setSales] = useState<ISale[]>([]);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saleForm, setSaleForm] = useState({ product: '', quantity: '1', amount: '', date: today(), note: '' });

  const loadProducts = () =>
    api.get('/products/admin/all').then((r) => setProducts(r.data?.data || [])).catch(() => error('Could not load products.'));
  const loadSales = () =>
    api.get('/sales').then((r) => setSales(r.data?.data || [])).catch(() => error('Could not load sales.'));

  useEffect(() => {
    loadProducts();
    loadSales();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, form);
        success('Product updated.');
      } else {
        await api.post('/products', form);
        success('Product added to the shop.');
      }
      setForm(emptyForm);
      setEditingId(null);
      loadProducts();
    } catch (err: any) {
      error(err.response?.data?.message || 'Could not save product.');
    }
  };

  const startEdit = (p: IProduct) => {
    setEditingId(p._id);
    setForm({
      title: p.title,
      amazonUrl: p.amazonUrl,
      priceDisplay: p.priceDisplay || '',
      category: p.category,
      imageUrl: p.imageUrl || '',
      description: p.description || '',
      featured: p.featured,
      active: p.active
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleActive = async (p: IProduct) => {
    try {
      await api.put(`/products/${p._id}`, { active: !p.active });
      loadProducts();
    } catch {
      error('Could not update visibility.');
    }
  };

  const removeProduct = async (p: IProduct) => {
    if (!window.confirm(`Delete "${p.title}" and its click and sales history? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      success('Product deleted.');
      loadProducts();
      loadSales();
    } catch {
      error('Could not delete product.');
    }
  };

  const saveSale = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/sales', {
        product: saleForm.product,
        quantity: Number(saleForm.quantity),
        amount: Number(saleForm.amount),
        date: saleForm.date,
        note: saleForm.note
      });
      success('Sale logged.');
      setSaleForm({ ...saleForm, quantity: '1', amount: '', note: '' });
      loadSales();
    } catch (err: any) {
      error(err.response?.data?.message || 'Could not log sale.');
    }
  };

  const removeSale = async (s: ISale) => {
    if (!window.confirm('Remove this sale entry?')) return;
    try {
      await api.delete(`/sales/${s._id}`);
      loadSales();
    } catch {
      error('Could not remove entry.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-4xl font-bold text-burgundy">Shop &amp; Orders</h1>
        <p className="font-reading text-charcoal/70 italic">Manage what is on sale and record the orders you see on Amazon.</p>
      </div>

      <div className="flex gap-2">
        {(['products', 'sales'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm rounded-md border capitalize ${
              tab === t ? 'bg-burgundy text-ivory border-burgundy' : 'border-brass/50 hover:border-burgundy'
            }`}
          >
            {t === 'products' ? 'Products' : 'Orders log'}
          </button>
        ))}
      </div>

      {tab === 'products' && (
        <>
          <form onSubmit={saveProduct} className="paper-card rounded-lg p-6 grid gap-4 sm:grid-cols-2">
            <h2 className="sm:col-span-2 font-display text-2xl font-bold text-burgundy">
              {editingId ? 'Edit product' : 'Add a product'}
            </h2>
            <input className={field} placeholder="Title *" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <input className={field} placeholder="Amazon link * (https://...)" required value={form.amazonUrl} onChange={(e) => setForm({ ...form, amazonUrl: e.target.value })} />
            <input className={field} placeholder="Price to show, e.g. ₹399 (optional)" value={form.priceDisplay} onChange={(e) => setForm({ ...form, priceDisplay: e.target.value })} />
            <select className={field} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as FormState['category'] })}>
              <option value="book">Book</option>
              <option value="signed">Signed copy</option>
              <option value="merch">Merchandise</option>
              <option value="other">Other</option>
            </select>
            <input className={`${field} sm:col-span-2`} placeholder="Image link (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <textarea className={`${field} sm:col-span-2`} rows={3} placeholder="Short description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Visible in the shop
            </label>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" className="bg-burgundy text-ivory px-5 py-2 rounded-md text-sm font-medium hover:bg-burgundy-dark">
                {editingId ? 'Save changes' : 'Add product'}
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="px-5 py-2 rounded-md text-sm border border-brass/50">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="paper-card rounded-lg p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-widest text-charcoal/60">
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3">Type</th>
                  <th className="py-2 pr-3 text-right">Total clicks</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.length === 0 && (
                  <tr><td colSpan={4} className="py-4 text-charcoal/60">No products yet.</td></tr>
                )}
                {products.map((p) => (
                  <tr key={p._id} className="border-t border-brass/20">
                    <td className="py-2 pr-3">
                      {p.title} {!p.active && <span className="text-xs text-charcoal/50">(hidden)</span>}
                    </td>
                    <td className="py-2 pr-3 capitalize">{p.category}</td>
                    <td className="py-2 pr-3 text-right">{p.clickCount ?? 0}</td>
                    <td className="py-2 text-right">
                      <div className="inline-flex gap-3">
                        <button onClick={() => toggleActive(p)} title={p.active ? 'Hide from shop' : 'Show in shop'}>
                          {p.active ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>
                        <button onClick={() => startEdit(p)} title="Edit"><Pencil size={16} /></button>
                        <button onClick={() => removeProduct(p)} title="Delete" className="text-burgundy"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'sales' && (
        <>
          <form onSubmit={saveSale} className="paper-card rounded-lg p-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <h2 className="sm:col-span-2 lg:col-span-4 font-display text-2xl font-bold text-burgundy">Log orders</h2>
            <select className={`${field} lg:col-span-2`} required value={saleForm.product} onChange={(e) => setSaleForm({ ...saleForm, product: e.target.value })}>
              <option value="">Choose a product *</option>
              {products.map((p) => (
                <option key={p._id} value={p._id}>{p.title}</option>
              ))}
            </select>
            <input className={field} type="number" min={1} required placeholder="Quantity" value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} />
            <input className={field} type="number" min={0} step="0.01" required placeholder="Total amount (₹)" value={saleForm.amount} onChange={(e) => setSaleForm({ ...saleForm, amount: e.target.value })} />
            <input className={field} type="date" required value={saleForm.date} onChange={(e) => setSaleForm({ ...saleForm, date: e.target.value })} />
            <input className={`${field} lg:col-span-3`} placeholder="Note (optional), e.g. Amazon report for the week" value={saleForm.note} onChange={(e) => setSaleForm({ ...saleForm, note: e.target.value })} />
            <button type="submit" className="bg-burgundy text-ivory px-5 py-2 rounded-md text-sm font-medium hover:bg-burgundy-dark">Log orders</button>
          </form>

          <div className="paper-card rounded-lg p-6 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-widest text-charcoal/60">
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Product</th>
                  <th className="py-2 pr-3 text-right">Qty</th>
                  <th className="py-2 pr-3 text-right">Amount</th>
                  <th className="py-2 pr-3">Note</th>
                  <th className="py-2" />
                </tr>
              </thead>
              <tbody>
                {sales.length === 0 && (
                  <tr><td colSpan={6} className="py-4 text-charcoal/60">No orders logged yet.</td></tr>
                )}
                {sales.map((s) => (
                  <tr key={s._id} className="border-t border-brass/20">
                    <td className="py-2 pr-3">{new Date(s.date).toLocaleDateString('en-IN')}</td>
                    <td className="py-2 pr-3">{s.product?.title || '(deleted product)'}</td>
                    <td className="py-2 pr-3 text-right">{s.quantity}</td>
                    <td className="py-2 pr-3 text-right">₹{s.amount.toLocaleString('en-IN')}</td>
                    <td className="py-2 pr-3 text-charcoal/70">{s.note}</td>
                    <td className="py-2 text-right">
                      <button onClick={() => removeSale(s)} title="Remove" className="text-burgundy"><Trash2 size={16} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
