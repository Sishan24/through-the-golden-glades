import React, { useEffect, useState } from 'react';
import { MousePointerClick, PackageCheck, IndianRupee, Store } from 'lucide-react';
import api from '../../api/client';
import { IShopAnalytics } from '../../types';

const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

const StatCard: React.FC<{ label: string; value: string | number; hint?: string; icon: React.ReactNode }> = ({
  label,
  value,
  hint,
  icon
}) => (
  <div className="paper-card rounded-lg p-5 flex items-start gap-4">
    <div className="text-burgundy mt-1">{icon}</div>
    <div>
      <p className="text-xs uppercase tracking-widest text-charcoal/60">{label}</p>
      <p className="font-display text-3xl font-bold text-charcoal">{value}</p>
      {hint && <p className="text-xs text-charcoal/60 mt-1">{hint}</p>}
    </div>
  </div>
);

export const AdminDashboard: React.FC = () => {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<IShopAnalytics | null>(null);
  const [site, setSite] = useState<Record<string, number> | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard-stats')
      .then((r) => setSite(r.data?.data?.metrics || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setError('');
    api
      .get(`/admin/shop-analytics?days=${days}`)
      .then((r) => setData(r.data?.data || null))
      .catch((e) => setError(e.response?.data?.message || 'Could not load shop analytics.'));
  }, [days]);

  const maxClicks = data ? Math.max(1, ...data.daily.map((d) => d.clicks)) : 1;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold text-burgundy">Overview</h1>
          <p className="font-reading text-charcoal/70 italic">How the shop and the site are doing.</p>
        </div>
        <div className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 text-sm rounded-md border ${
                days === d ? 'bg-burgundy text-ivory border-burgundy' : 'border-brass/50 hover:border-burgundy'
              }`}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>

      {error && <p className="text-burgundy bg-burgundy-50 border border-burgundy-200 rounded-md px-3 py-2">{error}</p>}

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Amazon clicks" value={data.totals.clicks} hint={`last ${data.days} days`} icon={<MousePointerClick size={22} />} />
            <StatCard label="Orders logged" value={data.totals.units} hint="copies/items you recorded" icon={<PackageCheck size={22} />} />
            <StatCard label="Revenue logged" value={inr(data.totals.revenue)} hint="from your sales entries" icon={<IndianRupee size={22} />} />
            <StatCard label="Products" value={data.totals.activeProducts} hint={`${data.totals.products} in total`} icon={<Store size={22} />} />
          </div>

          <p className="text-xs text-charcoal/60 -mt-4">
            Amazon does not share order data with outside websites, so clicks measure buying interest. Orders and revenue come from the
            sales you log on the Shop &amp; Orders page.
          </p>

          <section className="paper-card rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-burgundy">Clicks per day</h2>
            <div className="flex items-end gap-[2px] h-40" role="img" aria-label="Bar chart of Amazon clicks per day">
              {data.daily.map((d) => (
                <div
                  key={d.date}
                  title={`${d.date}: ${d.clicks} click${d.clicks === 1 ? '' : 's'}`}
                  className="flex-1 bg-burgundy/70 hover:bg-burgundy rounded-t-sm min-h-[2px]"
                  style={{ height: `${(d.clicks / maxClicks) * 100}%`, opacity: d.clicks === 0 ? 0.2 : 1 }}
                />
              ))}
            </div>
            <div className="flex justify-between text-xs text-charcoal/60">
              <span>{data.daily[0]?.date}</span>
              <span>{data.daily[data.daily.length - 1]?.date}</span>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="paper-card rounded-lg p-6 lg:col-span-2 overflow-x-auto">
              <h2 className="font-display text-2xl font-bold text-burgundy mb-3">By product</h2>
              {data.perProduct.length === 0 ? (
                <p className="text-charcoal/60 text-sm">No products yet. Add one on the Shop &amp; Orders page.</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-widest text-charcoal/60">
                      <th className="py-2 pr-3">Product</th>
                      <th className="py-2 pr-3 text-right">Clicks</th>
                      <th className="py-2 pr-3 text-right">Orders</th>
                      <th className="py-2 pr-3 text-right">Revenue</th>
                      <th className="py-2 text-right" title="Orders logged per 100 clicks">Per 100 clicks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.perProduct.map((p) => (
                      <tr key={p.id} className="border-t border-brass/20">
                        <td className="py-2 pr-3">
                          {p.title} {!p.active && <span className="text-xs text-charcoal/50">(hidden)</span>}
                        </td>
                        <td className="py-2 pr-3 text-right">{p.clicks}</td>
                        <td className="py-2 pr-3 text-right">{p.units}</td>
                        <td className="py-2 pr-3 text-right">{inr(p.revenue)}</td>
                        <td className="py-2 text-right">{p.conversionPer100 === null ? '-' : p.conversionPer100}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className="paper-card rounded-lg p-6">
              <h2 className="font-display text-2xl font-bold text-burgundy mb-3">Where clicks come from</h2>
              {data.sources.length === 0 ? (
                <p className="text-charcoal/60 text-sm">No clicks in this period.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.sources.map((s) => (
                    <li key={s.source} className="flex justify-between border-b border-brass/20 pb-1">
                      <span className="capitalize">{s.source}</span>
                      <span>{s.clicks}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {site && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Books" value={site.publishedBooks ?? 0} hint={`${site.totalBooks ?? 0} in total`} icon={<Store size={22} />} />
          <StatCard label="Journal posts" value={site.totalPosts ?? 0} hint={`${site.draftPosts ?? 0} drafts`} icon={<Store size={22} />} />
          <StatCard label="Reader letters" value={site.totalLetters ?? 0} hint={`${site.pendingLetters ?? 0} awaiting reply`} icon={<Store size={22} />} />
          <StatCard label="Gatherings" value={site.upcomingEvents ?? 0} hint="upcoming" icon={<Store size={22} />} />
        </section>
      )}
    </div>
  );
};
