import { useMemo, useState } from 'react';
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  Clock,
  User,
  QrCode,
  CreditCard,
  Banknote,
  CheckCircle2,
  Sparkles,
  Ticket,
} from 'lucide-react';
import type { CartLine, MenuItem, PaymentMethod } from '../types';
import { Drawer } from './Drawer';
import { KITCHEN_CAPACITY, FESTIVE_OFFER } from '../seed';
import { cn } from '../utils/cn';
import { formatINR } from '../utils/format';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartLine[];
  menu: MenuItem[];
  orders: { status: string }[];
  onInc: (id: string) => void;
  onDec: (id: string) => void;
  onClear: () => void;
  onPlace: (input: {
    customerName: string;
    lines: { item: MenuItem; qty: number }[];
    paymentMethod: PaymentMethod;
    discountPercent: number;
  }) => void;
}

const PAYMENTS: { key: PaymentMethod; icon: typeof QrCode; hint: string }[] = [
  { key: 'UPI / QR', icon: QrCode, hint: 'Scan & pay instantly' },
  { key: 'Campus Smart Card', icon: CreditCard, hint: 'Tap your campus card' },
  { key: 'Cash at Counter', icon: Banknote, hint: 'Pay at pickup' },
];

export function CartDrawer({
  open,
  onClose,
  cart,
  menu,
  orders,
  onInc,
  onDec,
  onClear,
  onPlace,
}: CartDrawerProps) {
  const [name, setName] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('UPI / QR');
  const [nameTouched, setNameTouched] = useState(false);

  const lines = useMemo(
    () =>
      cart
        .map((c) => {
          const item = menu.find((m) => m.id === c.itemId);
          return item ? { item, qty: c.qty } : null;
        })
        .filter(Boolean) as { item: MenuItem; qty: number }[],
    [cart, menu]
  );

  const subtotal = lines.reduce((s, l) => s + l.item.price * l.qty, 0);
  const discountPercent = FESTIVE_OFFER.percent;
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const total = subtotal - discountAmount;
  const maxPrep = lines.reduce((m, l) => Math.max(m, l.item.prepTimeMinutes), 0);
  const activeLoad = orders.filter((o) => o.status === 'preparing' || o.status === 'waiting').length;
  const queuePenalty = Math.max(0, activeLoad - KITCHEN_CAPACITY + 1) * 4;
  const eta = maxPrep + queuePenalty;

  const nameValid = name.trim().length >= 2;
  const canPlace = lines.length > 0 && nameValid;

  const reset = () => {
    setName('');
    setNameTouched(false);
    setPayment('UPI / QR');
  };

  const handlePlace = () => {
    if (!canPlace) {
      setNameTouched(true);
      return;
    }
    onPlace({ customerName: name, lines, paymentMethod: payment, discountPercent });
    reset();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title="Your Cart"
      subtitle={`${lines.length} item${lines.length === 1 ? '' : 's'} selected`}
      footer={
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Subtotal</span>
            <span className="font-semibold text-ink">{formatINR(subtotal)}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-sm">
              <span className="flex items-center gap-1.5 font-medium text-emerald-700">
                <Sparkles className="h-3.5 w-3.5" /> Festive Offer ({discountPercent}% off)
              </span>
              <span className="font-bold text-emerald-700">−{formatINR(discountAmount)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-ink">Total payable</span>
            <span className="font-display text-base font-extrabold text-ink">{formatINR(total)}</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-saffron-50 px-3 py-2 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-saffron-700">
              <Clock className="h-4 w-4" /> Est. wait
            </span>
            <span className="font-bold text-saffron-700">~{eta} mins</span>
          </div>
          <button
            onClick={handlePlace}
            disabled={!canPlace}
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-xl py-3 font-bold text-white transition',
              canPlace
                ? 'bg-saffron-500 hover:bg-saffron-600 active:scale-[0.98]'
                : 'cursor-not-allowed bg-slate-300'
            )}
          >
            <CheckCircle2 className="h-5 w-5" />
            Place Order · {formatINR(total)}
          </button>
          {!nameValid && nameTouched && (
            <p className="text-center text-xs text-rose-600">Please enter your name to continue.</p>
          )}
        </div>
      }
    >
      {lines.length === 0 ? (
        <div className="grid place-items-center py-16 text-center">
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-cream-100 text-slate-400">
            <ShoppingCart className="h-8 w-8" />
          </div>
          <p className="mt-3 font-semibold text-ink">Your cart is empty</p>
          <p className="mt-1 text-sm text-slate-500">Add some delicious items from the menu.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* name */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <User className="h-3.5 w-3.5" /> Customer Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setNameTouched(true)}
              placeholder="e.g. Aarav Sharma"
              className="w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-saffron-300 focus:ring-2 focus:ring-saffron-100"
            />
          </div>

          {/* items */}
          <div className="space-y-2">
            {lines.map(({ item, qty }) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-xl border border-cream-200 bg-white p-2.5"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-11 w-11 shrink-0 rounded-lg object-cover"
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = 'none';
                  }}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-ink">{item.name}</div>
                  <div className="text-xs text-slate-500">{formatINR(item.price)} · ~{item.prepTimeMinutes}m</div>
                </div>
                <div className="flex items-center gap-1 rounded-lg border border-cream-200 p-0.5">
                  <button
                    onClick={() => (qty === 1 ? onDec(item.id) : onDec(item.id))}
                    aria-label="Decrease"
                    className="grid h-7 w-7 place-items-center rounded-md text-slate-600 hover:bg-cream-100 active:scale-90"
                  >
                    {qty === 1 ? <Trash2 className="h-3.5 w-3.5 text-rose-500" /> : <Minus className="h-3.5 w-3.5" />}
                  </button>
                  <span className="w-5 text-center text-sm font-bold text-ink">{qty}</span>
                  <button
                    onClick={() => onInc(item.id)}
                    disabled={qty >= item.stockCount}
                    aria-label="Increase"
                    className="grid h-7 w-7 place-items-center rounded-md text-saffron-700 hover:bg-saffron-50 active:scale-90 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="w-16 text-right text-sm font-bold text-ink">{formatINR(item.price * qty)}</div>
              </div>
            ))}
          </div>

          <button
            onClick={onClear}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold text-slate-500 transition hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear cart
          </button>

          {/* payment */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <Sparkles className="h-3.5 w-3.5" /> Payment Method
            </label>
            <div className="grid gap-2">
              {PAYMENTS.map((p) => {
                const Icon = p.icon;
                const active = payment === p.key;
                return (
                  <button
                    key={p.key}
                    onClick={() => setPayment(p.key)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition',
                      active
                        ? 'border-saffron-300 bg-saffron-50 ring-1 ring-saffron-200'
                        : 'border-cream-200 bg-white hover:border-slate-300'
                    )}
                  >
                    <div
                      className={cn(
                        'grid h-9 w-9 place-items-center rounded-lg',
                        active ? 'bg-saffron-500 text-white' : 'bg-cream-100 text-slate-500'
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-ink">{p.key}</div>
                      <div className="text-[11px] text-slate-500">{p.hint}</div>
                    </div>
                    <div
                      className={cn(
                        'grid h-4 w-4 place-items-center rounded-full border',
                        active ? 'border-saffron-500 bg-saffron-500 text-white' : 'border-slate-300'
                      )}
                    >
                      {active && <CheckCircle2 className="h-3 w-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
              <Ticket className="h-3 w-3" /> Simulated checkout — no real payment is processed.
            </p>
          </div>
        </div>
      )}
    </Drawer>
  );
}
