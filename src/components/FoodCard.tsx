import { useState } from 'react';
import { Clock, Flame, Minus, Plus } from 'lucide-react';
import type { MenuItem } from '../types';
import { CATEGORY_STYLES } from './categoryStyles';
import { getFoodIcon } from './foodIcons';
import { cn } from '../utils/cn';
import { formatINR } from '../utils/format';

interface FoodCardProps {
  item: MenuItem;
  qty: number;
  onInc: () => void;
  onDec: () => void;
}

export function FoodCard({ item, qty, onInc, onDec }: FoodCardProps) {
  const style = CATEGORY_STYLES[item.category];
  const CatIcon = style.icon;
  const ItemIcon = getFoodIcon(item.icon);
  const out = !item.available || item.stockCount <= 0;
  const low = !out && item.stockCount <= 5;
  const [imgOk, setImgOk] = useState(true);

  return (
    <div
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-cardHover',
        out && 'opacity-70'
      )}
    >
      {/* visual header */}
      <div className={cn('relative h-28 w-full overflow-hidden', !imgOk && cn('bg-gradient-to-br', style.gradient))}>
        {imgOk ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            onError={() => setImgOk(false)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <>
            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] [background-size:14px_14px]" />
            <span className="absolute right-3 top-3 text-3xl drop-shadow-sm">{style.emoji}</span>
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-transparent" />
        {/* distinct dish icon badge — always visible */}
        <div className="absolute left-3 top-3 grid h-9 w-9 place-items-center rounded-xl bg-white/25 text-white backdrop-blur-sm">
          <ItemIcon className="h-5 w-5" />
        </div>
        <span className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-bold text-ink backdrop-blur-sm">
          <CatIcon className="h-3 w-3" />
          {item.category}
        </span>
        {out && (
          <div className="absolute inset-0 grid place-items-center bg-ink/55 backdrop-blur-[1px]">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* body */}
      <div className="flex flex-1 flex-col px-3.5 py-3">
        <h3 className="font-display text-base font-bold leading-tight text-ink">{item.name}</h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500">{item.description}</p>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-cream-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            <Clock className="h-3 w-3" /> ~{item.prepTimeMinutes}m
          </span>
          {low ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 px-2 py-0.5 text-[11px] font-bold text-rose-700">
              <Flame className="h-3 w-3" /> Low · {item.stockCount} left
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              {item.stockCount} left
            </span>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="font-display text-lg font-extrabold text-ink">
            {formatINR(item.price)}
          </span>

          {out ? (
            <span className="rounded-lg bg-cream-100 px-3 py-1.5 text-xs font-semibold text-slate-400">
              Unavailable
            </span>
          ) : qty === 0 ? (
            <button
              onClick={onInc}
              className="inline-flex items-center gap-1 rounded-lg bg-saffron-500 px-3 py-1.5 text-sm font-bold text-white shadow-sm transition hover:bg-saffron-600 active:scale-95"
            >
              <Plus className="h-4 w-4" /> Add
            </button>
          ) : (
            <div className="flex items-center gap-1 rounded-lg border border-saffron-200 bg-saffron-50 p-0.5">
              <button
                onClick={onDec}
                aria-label="Decrease"
                className="grid h-7 w-7 place-items-center rounded-md bg-white text-saffron-700 shadow-sm transition hover:bg-saffron-100 active:scale-90"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-5 text-center text-sm font-bold text-ink">{qty}</span>
              <button
                onClick={onInc}
                disabled={qty >= item.stockCount}
                aria-label="Increase"
                className="grid h-7 w-7 place-items-center rounded-md bg-white text-saffron-700 shadow-sm transition hover:bg-saffron-100 active:scale-90 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
