import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, ShoppingBag, X } from 'lucide-react';
import type { MenuItem, CartLine } from '../types';
import { CATEGORIES } from '../seed';
import { CATEGORY_STYLES } from './categoryStyles';
import { FoodCard } from './FoodCard';
import { cn } from '../utils/cn';

type SortKey = 'popular' | 'priceAsc' | 'priceDesc' | 'prepAsc';

interface CustomerMenuProps {
  menu: MenuItem[];
  cart: CartLine[];
  onAdd: (id: string) => void;
  onRemove: (id: string) => void;
  onOpenCart: () => void;
}

export function CustomerMenu({ menu, cart, onAdd, onRemove, onOpenCart }: CustomerMenuProps) {
  const [category, setCategory] = useState<'All' | MenuItem['category']>('All');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('popular');

  const filtered = useMemo(() => {
    let list = menu.slice();
    if (category !== 'All') list = list.filter((m) => m.category === category);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (m) => m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
      );
    }
    switch (sort) {
      case 'priceAsc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'priceDesc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'prepAsc':
        list.sort((a, b) => a.prepTimeMinutes - b.prepTimeMinutes);
        break;
      default:
        list.sort((a, b) => b.totalSold - a.totalSold);
    }
    // keep sold-out at bottom within same sort
    list.sort((a, b) => Number(a.available && a.stockCount > 0 ? 0 : 1) - Number(b.available && b.stockCount > 0 ? 0 : 1));
    return list;
  }, [menu, category, query, sort]);

  const cartCount = cart.reduce((s, c) => s + c.qty, 0);
  const cartTotal = cart.reduce((s, c) => {
    const item = menu.find((m) => m.id === c.itemId);
    return s + (item ? item.price * c.qty : 0);
  }, 0);

  const tabs: ('All' | MenuItem['category'])[] = ['All', ...CATEGORIES];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-32 pt-5 sm:px-6">
      {/* hero strip */}
      <div className="mb-5 overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-zinc-800 to-zinc-900 p-5 sm:p-7">
        <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
              Skip the queue. Pre-order your bite.
            </h1>
            <p className="mt-1 max-w-xl text-sm text-white/70">
              Browse the campus canteen menu, place your order, and track it live — from kitchen to counter.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-2 text-white">
            <ShoppingBag className="h-5 w-5 text-saffron-400" />
            <div className="text-sm font-semibold">
              {cartCount} item{cartCount === 1 ? '' : 's'} · ₹{cartTotal}
            </div>
          </div>
        </div>
      </div>

      {/* controls */}
      <div className="sticky top-[112px] z-30 -mx-4 mb-4 bg-cream-50/80 px-4 py-2 backdrop-blur-md sm:static sm:mx-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search dosa, chai, pav bhaji…"
              className="w-full rounded-xl border border-cream-200 bg-white py-2.5 pl-9 pr-9 text-sm text-ink outline-none transition focus:border-saffron-300 focus:ring-2 focus:ring-saffron-100"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full bg-cream-100 text-slate-500 hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-xl border border-cream-200 bg-white px-3 py-2.5 text-sm font-medium text-ink outline-none focus:border-saffron-300"
            >
              <option value="popular">Most Popular</option>
              <option value="priceAsc">Price: Low → High</option>
              <option value="priceDesc">Price: High → Low</option>
              <option value="prepAsc">Fastest First</option>
            </select>
          </div>
        </div>

        {/* category pills */}
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {tabs.map((t) => {
            const active = category === t;
            const icon = t === 'All' ? null : CATEGORY_STYLES[t].icon;
            const Icon = icon;
            return (
              <button
                key={t}
                onClick={() => setCategory(t)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition',
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-cream-200 bg-white text-slate-600 hover:border-slate-300 hover:text-ink'
                )}
              >
                {Icon && <Icon className="h-3.5 w-3.5" />}
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* grid */}
      {filtered.length === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-cream-200 bg-white py-16 text-center">
          <p className="text-sm text-slate-500">No items match your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {filtered.map((item) => {
            const line = cart.find((c) => c.itemId === item.id);
            return (
              <FoodCard
                key={item.id}
                item={item}
                qty={line?.qty ?? 0}
                onInc={() => onAdd(item.id)}
                onDec={() => onRemove(item.id)}
              />
            );
          })}
        </div>
      )}

      {/* floating cart bar */}
      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-40 mx-auto w-fit px-4">
          <button
            onClick={onOpenCart}
            className="flex items-center gap-3 rounded-2xl bg-ink px-5 py-3 text-white shadow-pop transition hover:scale-[1.02] active:scale-95"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-saffron-500 text-xs font-bold">
              {cartCount}
            </span>
            <span className="font-semibold">View Cart · ₹{cartTotal}</span>
            <ShoppingBag className="h-5 w-5 text-saffron-400" />
          </button>
        </div>
      )}
    </div>
  );
}
