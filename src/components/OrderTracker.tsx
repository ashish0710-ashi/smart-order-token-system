import { useMemo, useState } from 'react';
import {
  Ticket,
  Clock,
  CheckCircle2,
  ChefHat,
  Bell,
  History,
  Hourglass,
  PartyPopper,
  X,
} from 'lucide-react';
import type { Order } from '../types';
import { STATUS_STYLES } from './statusStyles';
import { cn } from '../utils/cn';
import { formatDuration, formatElapsed, formatTime } from '../utils/format';

interface OrderTrackerProps {
  orders: Order[];
  activeToken: string | null;
  now: number;
  onDismissToken: () => void;
}

type Tab = 'proceeding' | 'waiting' | 'completed';

export function OrderTracker({ orders, activeToken, now, onDismissToken }: OrderTrackerProps) {
  const [tab, setTab] = useState<Tab>('proceeding');

  const activeOrder = useMemo(
    () => orders.find((o) => o.token === activeToken) ?? null,
    [orders, activeToken]
  );

  const proceeding = orders.filter((o) => o.status === 'preparing' || o.status === 'ready');
  const waiting = orders.filter((o) => o.status === 'waiting');
  const completed = orders.filter((o) => o.status === 'completed');

  const tabs: { key: Tab; label: string; count: number; icon: typeof Clock }[] = [
    { key: 'proceeding', label: 'Proceeding', count: proceeding.length, icon: ChefHat },
    { key: 'waiting', label: 'Waiting List', count: waiting.length, icon: Hourglass },
    { key: 'completed', label: 'Completed', count: completed.length, icon: History },
  ];

  return (
    <div className="space-y-4">
      {/* active token hero */}
      {activeOrder && (
        <ActiveTokenBanner order={activeOrder} now={now} onDismiss={onDismissToken} />
      )}

      {/* tabs */}
      <div className="flex gap-1 rounded-2xl border border-cream-200 bg-white p-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-sm font-semibold transition',
                active ? 'bg-ink text-white shadow-sm' : 'text-slate-600 hover:bg-cream-100'
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="hidden sm:inline">{t.label}</span>
              <span
                className={cn(
                  'rounded-full px-1.5 text-[11px] font-bold',
                  active ? 'bg-white/20 text-white' : 'bg-cream-100 text-slate-500'
                )}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {tab === 'proceeding' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {proceeding.length === 0 ? (
            <EmptyState icon={ChefHat} text="No orders being prepared right now." />
          ) : (
            proceeding
              .sort((a, b) => a.orderedAt - b.orderedAt)
              .map((o) => <ProceedingCard key={o.id} order={o} now={now} highlight={o.token === activeToken} />)
          )}
        </div>
      )}

      {tab === 'waiting' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {waiting.length === 0 ? (
            <EmptyState icon={Hourglass} text="No orders in the waiting list." />
          ) : (
            waiting
              .sort((a, b) => a.orderedAt - b.orderedAt)
              .map((o, i) => (
                <WaitingCard key={o.id} order={o} position={i + 1} now={now} highlight={o.token === activeToken} />
              ))
          )}
        </div>
      )}

      {tab === 'completed' && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {completed.length === 0 ? (
            <EmptyState icon={History} text="No completed orders yet today." />
          ) : (
            completed
              .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
              .map((o) => <CompletedCard key={o.id} order={o} />)
          )}
        </div>
      )}
    </div>
  );
}

function ActiveTokenBanner({ order, now, onDismiss }: { order: Order; now: number; onDismiss: () => void }) {
  const style = STATUS_STYLES[order.status];
  const elapsed = now - order.orderedAt;
  const ready = order.status === 'ready';

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-white p-4 shadow-card',
        ready ? 'border-emerald-300 ring-2 ring-emerald-200' : 'border-cream-200'
      )}
    >
      {ready && (
        <div className="pointer-events-none absolute -right-2 -top-2 text-5xl opacity-20 animate-confettiBurst">
          <PartyPopper className="h-16 w-16 text-emerald-500" />
        </div>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-saffron-400 to-saffron-600 text-white shadow-pop">
            <Ticket className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Your Token
            </div>
            <div className="font-display text-2xl font-extrabold text-ink">#{order.token}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={cn('rounded-full border px-2.5 py-1 text-xs font-bold', style.badge)}>
            <span className={cn('mr-1 inline-block h-1.5 w-1.5 rounded-full align-middle', style.dot)} />
            {style.label}
          </span>
          <button
            onClick={onDismiss}
            className="grid h-7 w-7 place-items-center rounded-full bg-cream-100 text-slate-500 hover:text-ink"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <span className="flex items-center gap-1 text-slate-500">
          <Clock className="h-4 w-4" /> Elapsed <b className="text-ink">{formatElapsed(elapsed)}</b>
        </span>
        <span className="text-slate-300">·</span>
        <span className="text-slate-500">
          {order.items.length} item{order.items.length === 1 ? '' : 's'} · <b className="text-ink">₹{order.total}</b>
        </span>
      </div>

      {ready ? (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-bold text-emerald-700">
          <Bell className="h-5 w-5 animate-pulse" /> Your order is ready! Please collect at the counter.
        </div>
      ) : order.status === 'preparing' ? (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full bg-cream-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-saffron-400 to-saffron-600 transition-all duration-1000"
              style={{
                width: `${Math.min(100, Math.max(8, ((now - (order.startedAt ?? order.orderedAt)) / (Math.max(1, order.items.reduce((m, i) => Math.max(m, i.prepTimeMinutes), 0) * 60 * 1000)) * 100)))}%`,
              }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">The kitchen is preparing your food…</p>
        </div>
      ) : (
        <p className="mt-3 text-xs text-violet-600">
          In waiting list — your order starts once a kitchen slot opens.
        </p>
      )}
    </div>
  );
}

function ProceedingCard({ order, now, highlight }: { order: Order; now: number; highlight: boolean }) {
  const style = STATUS_STYLES[order.status];
  const elapsed = now - (order.startedAt ?? order.orderedAt);
  const totalPrep = order.items.reduce((m, i) => Math.max(m, i.prepTimeMinutes), 0) * 60 * 1000;
  const pct = order.status === 'ready' ? 100 : Math.min(99, Math.max(5, (elapsed / totalPrep) * 100));

  return (
    <div
      className={cn(
        'rounded-2xl border bg-white p-3.5 shadow-card transition',
        order.status === 'ready' ? 'border-emerald-300' : 'border-cream-200',
        highlight && 'ring-2 ring-saffron-200'
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-display text-base font-extrabold text-ink">#{order.token}</span>
          <span className="text-xs text-slate-500">{order.customerName}</span>
        </div>
        <span className={cn('rounded-full border px-2 py-0.5 text-[11px] font-bold', style.badge)}>
          {style.label}
        </span>
      </div>

      <div className="mt-2 text-xs text-slate-600">
        {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
      </div>

      <div className="mt-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-cream-100">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-1000',
              order.status === 'ready' ? 'bg-emerald-500' : 'bg-gradient-to-r from-saffron-400 to-saffron-600'
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {formatElapsed(elapsed)}
          </span>
          {order.status === 'ready' && (
            <span className="font-bold text-emerald-600">Collect now!</span>
          )}
        </div>
      </div>
    </div>
  );
}

function WaitingCard({
  order,
  position,
  now,
  highlight,
}: {
  order: Order;
  position: number;
  now: number;
  highlight: boolean;
}) {
  const elapsed = now - order.orderedAt;
  const eta = position * 4;
  return (
    <div
      className={cn(
        'rounded-2xl border border-violet-200 bg-violet-50/60 p-3.5',
        highlight && 'ring-2 ring-saffron-200'
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-violet-500 text-xs font-bold text-white">
            {position}
          </span>
          <span className="font-display text-base font-extrabold text-ink">#{order.token}</span>
        </div>
        <span className="rounded-full border border-violet-200 bg-white px-2 py-0.5 text-[11px] font-bold text-violet-700">
          Waiting
        </span>
      </div>
      <div className="mt-2 text-xs text-slate-600">
        {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px]">
        <span className="flex items-center gap-1 text-slate-500">
          <Clock className="h-3 w-3" /> {formatElapsed(elapsed)} in queue
        </span>
        <span className="font-bold text-violet-700">~{eta}m to start</span>
      </div>
    </div>
  );
}

function CompletedCard({ order }: { order: Order }) {
  const duration = (order.completedAt ?? 0) - order.orderedAt;
  return (
    <div className="rounded-2xl border border-cream-200 bg-white p-3.5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-slate-400" />
          <span className="font-display text-base font-extrabold text-slate-700">#{order.token}</span>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
          Done
        </span>
      </div>
      <div className="mt-1.5 text-xs font-medium text-slate-600">{order.customerName}</div>
      <div className="mt-1 text-xs text-slate-500">
        {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px]">
        <span className="text-slate-500">Picked up {formatTime(order.completedAt ?? 0)}</span>
        <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
          <Clock className="h-3 w-3" /> {formatDuration(duration)}
        </span>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: typeof Clock; text: string }) {
  return (
    <div className="col-span-full grid place-items-center rounded-2xl border border-dashed border-cream-200 bg-white py-12 text-center">
      <Icon className="h-8 w-8 text-slate-300" />
      <p className="mt-2 text-sm text-slate-500">{text}</p>
    </div>
  );
}
