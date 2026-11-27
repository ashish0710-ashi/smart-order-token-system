import { useMemo } from 'react';
import {
  TrendingUp,
  ShoppingBag,
  Receipt,
  Timer,
  AlertTriangle,
  PackageX,
  Trophy,
  Clock3,
} from 'lucide-react';
import type { MenuItem, Order } from '../types';
import { cn } from '../utils/cn';
import { formatINR, formatDuration } from '../utils/format';

interface AnalyticsViewProps {
  orders: Order[];
  menu: MenuItem[];
}

export function AnalyticsView({ orders, menu }: AnalyticsViewProps) {
  const completed = orders.filter((o) => o.status === 'completed');

  const totalRevenue = completed.reduce((s, o) => s + o.total, 0);
  const totalOrders = completed.length;
  const aov = totalOrders > 0 ? totalRevenue / totalOrders : 0;
  const avgDelivery =
    totalOrders > 0
      ? completed.reduce((s, o) => s + ((o.completedAt ?? 0) - o.orderedAt), 0) / totalOrders
      : 0;

  const topItems = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    for (const o of completed) {
      for (const l of o.items) {
        const e = map.get(l.itemId) ?? { name: l.name, qty: 0, revenue: 0 };
        e.qty += l.qty;
        e.revenue += l.price * l.qty;
        map.set(l.itemId, e);
      }
    }
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 6);
  }, [completed]);

  const maxTop = topItems[0]?.qty ?? 1;

  const lowOrOut = menu.filter((m) => !m.available || m.stockCount <= 5);

  // peak hour distribution (last 24h of completed + placed orders)
  const peakHours = useMemo(() => {
    const buckets = Array.from({ length: 24 }, () => 0);
    for (const o of orders) {
      const h = new Date(o.orderedAt).getHours();
      buckets[h] += 1;
    }
    return buckets;
  }, [orders]);
  const maxPeak = Math.max(1, ...peakHours);

  const kpis = [
    {
      label: 'Total Revenue',
      value: formatINR(totalRevenue),
      icon: TrendingUp,
      color: 'from-saffron-400 to-saffron-600',
    },
    {
      label: 'Total Orders',
      value: totalOrders.toString(),
      icon: ShoppingBag,
      color: 'from-emerald-400 to-emerald-600',
    },
    {
      label: 'Average Order Value',
      value: formatINR(aov),
      icon: Receipt,
      color: 'from-sky-400 to-blue-600',
    },
    {
      label: 'Average Delivery Time',
      value: formatDuration(avgDelivery),
      icon: Timer,
      color: 'from-violet-400 to-violet-600',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <h1 className="mb-4 font-display text-xl font-extrabold text-ink">Owner Analytics</h1>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="relative overflow-hidden rounded-2xl border border-cream-200 bg-white p-4 shadow-card"
            >
              <div className={cn('absolute -right-4 -top-4 h-16 w-16 rounded-full bg-gradient-to-br opacity-10', k.color)} />
              <div className={cn('grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br text-white', k.color)}>
                <Icon className="h-4.5 w-4.5" />
              </div>
              <div className="mt-3 font-display text-2xl font-extrabold text-ink">{k.value}</div>
              <div className="text-xs font-medium text-slate-500">{k.label}</div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Top selling */}
        <section className="rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
          <div className="mb-3 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-saffron-500" />
            <h2 className="font-display text-sm font-bold text-ink">Top-Selling Items</h2>
          </div>
          {topItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No completed orders yet.</p>
          ) : (
            <div className="space-y-2.5">
              {topItems.map((it, i) => (
                <div key={it.name}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-ink">
                      <span className={cn('grid h-4 w-4 place-items-center rounded-full text-[9px] font-bold text-white',
                        i === 0 ? 'bg-saffron-500' : i === 1 ? 'bg-slate-400' : i === 2 ? 'bg-amber-700' : 'bg-slate-300')}>
                        {i + 1}
                      </span>
                      {it.name}
                    </span>
                    <span className="text-slate-500">
                      {it.qty} sold · {formatINR(it.revenue)}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-cream-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-saffron-400 to-saffron-600 transition-all"
                      style={{ width: `${(it.qty / maxTop) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Low / out of stock */}
        <section className="rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
          <div className="mb-3 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            <h2 className="font-display text-sm font-bold text-ink">Low / Out-of-Stock Summary</h2>
          </div>
          {lowOrOut.length === 0 ? (
            <div className="grid place-items-center py-8 text-center">
              <PackageX className="h-7 w-7 text-emerald-400" />
              <p className="mt-2 text-sm text-slate-500">All items well stocked.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {lowOrOut.map((m) => {
                const out = !m.available || m.stockCount === 0;
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-cream-200 px-3 py-2"
                  >
                    <div>
                      <div className="text-sm font-semibold text-ink">{m.name}</div>
                      <div className="text-xs text-slate-500">{m.category}</div>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-0.5 text-xs font-bold',
                        out ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                      )}
                    >
                      {out ? 'Out of Stock' : `${m.stockCount} left`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Peak hour chart */}
      <section className="mt-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-card">
        <div className="mb-4 flex items-center gap-2">
          <Clock3 className="h-4 w-4 text-saffron-500" />
          <h2 className="font-display text-sm font-bold text-ink">Peak-Hour Order Distribution</h2>
        </div>
        <div className="flex h-40 items-end gap-1">
          {peakHours.map((count, h) => (
            <div key={h} className="group flex flex-1 flex-col items-center justify-end">
              <div
                className={cn(
                  'w-full rounded-t-md transition-all',
                  count > 0 ? 'bg-gradient-to-t from-saffron-500 to-saffron-300' : 'bg-cream-100'
                )}
                style={{ height: `${Math.max(2, (count / maxPeak) * 100)}%` }}
                title={`${h}:00 — ${count} orders`}
              />
              {h % 3 === 0 && (
                <span className="mt-1 text-[9px] font-medium text-slate-400">{h}</span>
              )}
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-400">Orders by hour (0–23). Hover bars for counts.</p>
      </section>
    </div>
  );
}
