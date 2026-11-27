import { useState } from 'react';
import {
  ChefHat,
  Hourglass,
  CheckCircle2,
  Play,
  Bell,
  PackageCheck,
  Timer,
  Boxes,
  AlertTriangle,
  Minus,
  Plus,
  Power,
} from 'lucide-react';
import type { MenuItem, Order } from '../types';
import { STATUS_STYLES } from './statusStyles';
import { cn } from '../utils/cn';
import { formatElapsed, formatDuration, formatINR } from '../utils/format';

type Tab = 'board' | 'stock';

interface KitchenViewProps {
  orders: Order[];
  menu: MenuItem[];
  now: number;
  onAdvance: (orderId: string, status: 'preparing' | 'ready' | 'completed') => void;
  onComplete: (orderId: string) => void;
  onToggleAvailable: (itemId: string, available: boolean) => void;
  onAdjustStock: (itemId: string, delta: number) => void;
}

export function KitchenView({
  orders,
  menu,
  now,
  onAdvance,
  onComplete,
  onToggleAvailable,
  onAdjustStock,
}: KitchenViewProps) {
  const [tab, setTab] = useState<Tab>('board');

  const waiting = orders.filter((o) => o.status === 'waiting').sort((a, b) => a.orderedAt - b.orderedAt);
  const proceeding = orders
    .filter((o) => o.status === 'preparing' || o.status === 'ready')
    .sort((a, b) => a.orderedAt - b.orderedAt);
  const completed = orders
    .filter((o) => o.status === 'completed')
    .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));

  return (
    <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-xl font-extrabold text-ink">Kitchen &amp; Stock Control</h1>
        <div className="flex gap-1 rounded-xl border border-cream-200 bg-white p-1">
          {(['board', 'stock'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition',
                tab === t ? 'bg-ink text-white' : 'text-slate-600 hover:bg-cream-100'
              )}
            >
              {t === 'board' ? <ChefHat className="h-4 w-4" /> : <Boxes className="h-4 w-4" />}
              {t === 'board' ? 'Order Board' : 'Stock'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'board' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          <Column
            title="Waiting List"
            icon={Hourglass}
            accent="violet"
            count={waiting.length}
            orders={waiting}
            now={now}
            emptyText="No queued orders."
            renderAction={(o) => (
              <button
                onClick={() => onAdvance(o.id, 'preparing')}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 py-2 text-xs font-bold text-white transition hover:bg-violet-700 active:scale-95"
              >
                <Play className="h-3.5 w-3.5" /> Start Preparing
              </button>
            )}
          />
          <Column
            title="Proceeding"
            icon={ChefHat}
            accent="amber"
            count={proceeding.length}
            orders={proceeding}
            now={now}
            emptyText="Nothing on the grill."
            renderAction={(o) =>
              o.status === 'preparing' ? (
                <button
                  onClick={() => onAdvance(o.id, 'ready')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 py-2 text-xs font-bold text-white transition hover:bg-amber-600 active:scale-95"
                >
                  <Bell className="h-3.5 w-3.5" /> Mark Ready
                </button>
              ) : (
                <button
                  onClick={() => onComplete(o.id)}
                  className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 active:scale-95"
                >
                  <PackageCheck className="h-3.5 w-3.5" /> Complete &amp; Deliver
                </button>
              )
            }
          />
          <Column
            title="Completed"
            icon={CheckCircle2}
            accent="slate"
            count={completed.length}
            orders={completed}
            now={now}
            emptyText="No deliveries yet."
            compact
          />
        </div>
      ) : (
        <StockPanel
          menu={menu}
          onToggleAvailable={onToggleAvailable}
          onAdjustStock={onAdjustStock}
        />
      )}
    </div>
  );
}

function Column({
  title,
  icon: Icon,
  accent,
  count,
  orders,
  now,
  emptyText,
  renderAction,
  compact,
}: {
  title: string;
  icon: typeof ChefHat;
  accent: 'violet' | 'amber' | 'slate';
  count: number;
  orders: Order[];
  now: number;
  emptyText: string;
  renderAction?: (o: Order) => React.ReactNode;
  compact?: boolean;
}) {
  const accents = {
    violet: { ring: 'border-violet-200', chip: 'bg-violet-100 text-violet-700', dot: 'bg-violet-500' },
    amber: { ring: 'border-amber-200', chip: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    slate: { ring: 'border-cream-200', chip: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' },
  }[accent];

  return (
    <section className={cn('rounded-2xl border bg-white p-3 shadow-card', accents.ring)}>
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={cn('grid h-8 w-8 place-items-center rounded-lg', accents.chip)}>
            <Icon className="h-4 w-4" />
          </span>
          <h2 className="font-display text-sm font-bold text-ink">{title}</h2>
        </div>
        <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold', accents.chip)}>{count}</span>
      </div>

      <div className="space-y-2.5">
        {orders.length === 0 ? (
          <div className="grid place-items-center rounded-xl border border-dashed border-cream-200 py-10 text-center text-xs text-slate-400">
            {emptyText}
          </div>
        ) : (
          orders.map((o) => (
            <KitchenOrderCard key={o.id} order={o} now={now} renderAction={renderAction} compact={compact} />
          ))
        )}
      </div>
    </section>
  );
}

function KitchenOrderCard({
  order,
  now,
  renderAction,
  compact,
}: {
  order: Order;
  now: number;
  renderAction?: (o: Order) => React.ReactNode;
  compact?: boolean;
}) {
  const style = STATUS_STYLES[order.status];
  const elapsed = now - (order.startedAt ?? order.orderedAt);
  const duration = (order.completedAt ?? 0) - order.orderedAt;

  return (
    <div className={cn('rounded-xl border bg-white p-3 shadow-sm', style.ring, 'ring-1')}>
      <div className="flex items-center justify-between">
        <span className="font-display text-base font-extrabold text-ink">#{order.token}</span>
        <span className={cn('rounded-full border px-2 py-0.5 text-[10px] font-bold', style.badge)}>
          {style.label}
        </span>
      </div>
      <div className="mt-0.5 text-xs font-medium text-slate-600">{order.customerName}</div>
      <div className="mt-1.5 space-y-0.5">
        {order.items.map((i) => (
          <div key={i.itemId} className="flex items-center justify-between text-xs">
            <span className="text-slate-700">
              <b className="text-ink">{i.qty}×</b> {i.name}
            </span>
            <span className="text-slate-400">{formatINR(i.price * i.qty)}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px]">
        <span className="flex items-center gap-1 font-semibold text-slate-500">
          <Timer className="h-3 w-3" />
          {order.status === 'completed'
            ? `Delivered in ${formatDuration(duration)}`
            : `${formatElapsed(elapsed)} elapsed`}
        </span>
        <span className="font-bold text-ink">{formatINR(order.total)}</span>
      </div>
      {renderAction && <div className="mt-2.5">{renderAction(order)}</div>}
      {compact && order.status === 'completed' && (
        <div className="mt-2 rounded-md bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-700">
          Delivered in {formatDuration(duration)}
        </div>
      )}
    </div>
  );
}

function StockPanel({
  menu,
  onToggleAvailable,
  onAdjustStock,
}: {
  menu: MenuItem[];
  onToggleAvailable: (id: string, available: boolean) => void;
  onAdjustStock: (id: string, delta: number) => void;
}) {
  const lowStock = menu.filter((m) => m.available && m.stockCount <= 5);
  const outStock = menu.filter((m) => !m.available || m.stockCount === 0);

  return (
    <div className="space-y-4">
      {(lowStock.length > 0 || outStock.length > 0) && (
        <div className="grid gap-2 sm:grid-cols-2">
          {lowStock.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-600" />
              <div className="text-xs">
                <div className="font-bold text-amber-800">Low stock alerts</div>
                <div className="text-amber-700">
                  {lowStock.map((m) => m.name).join(', ')}
                </div>
              </div>
            </div>
          )}
          {outStock.length > 0 && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 text-rose-600" />
              <div className="text-xs">
                <div className="font-bold text-rose-800">Out of stock</div>
                <div className="text-rose-700">
                  {outStock.map((m) => m.name).join(', ')}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-card">
        <div className="hidden grid-cols-12 gap-2 border-b border-cream-200 bg-cream-50/60 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 sm:grid">
          <div className="col-span-5">Item</div>
          <div className="col-span-2">Category</div>
          <div className="col-span-2 text-center">Stock</div>
          <div className="col-span-3 text-right">Controls</div>
        </div>
        <div className="divide-y divide-cream-200">
          {menu.map((m) => {
            const out = !m.available || m.stockCount === 0;
            const low = !out && m.stockCount <= 5;
            return (
              <div
                key={m.id}
                className="grid grid-cols-1 gap-3 px-4 py-3 sm:grid-cols-12 sm:items-center sm:gap-2"
              >
                <div className="col-span-5">
                  <div className="text-sm font-semibold text-ink">{m.name}</div>
                  <div className="text-xs text-slate-500">{formatINR(m.price)} · ~{m.prepTimeMinutes}m prep</div>
                </div>
                <div className="col-span-2">
                  <span className="rounded-md bg-cream-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {m.category}
                  </span>
                </div>
                <div className="col-span-2 sm:text-center">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold',
                      out
                        ? 'bg-rose-100 text-rose-700'
                        : low
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-emerald-50 text-emerald-700'
                    )}
                  >
                    {out ? 'Out' : `${m.stockCount} left`}
                  </span>
                </div>
                <div className="col-span-3 flex flex-wrap items-center justify-start gap-1.5 sm:justify-end">
                  <div className="flex items-center gap-1 rounded-lg border border-cream-200 p-0.5">
                    <button
                      onClick={() => onAdjustStock(m.id, -1)}
                      className="grid h-7 w-7 place-items-center rounded-md text-slate-600 hover:bg-cream-100 active:scale-90"
                      aria-label="Minus 1"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-sm font-bold text-ink">{m.stockCount}</span>
                    <button
                      onClick={() => onAdjustStock(m.id, 1)}
                      className="grid h-7 w-7 place-items-center rounded-md text-emerald-700 hover:bg-emerald-50 active:scale-90"
                      aria-label="Plus 1"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => onAdjustStock(m.id, 10)}
                    className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    +10
                  </button>
                  <button
                    onClick={() => onToggleAvailable(m.id, !m.available)}
                    className={cn(
                      'flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-bold transition',
                      m.available
                        ? 'border-cream-200 bg-cream-100 text-slate-600 hover:border-rose-200 hover:text-rose-700'
                        : 'border-emerald-200 bg-emerald-600 text-white hover:bg-emerald-700'
                    )}
                  >
                    <Power className="h-3 w-3" />
                    {m.available ? 'Mark Out' : 'Restock'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
