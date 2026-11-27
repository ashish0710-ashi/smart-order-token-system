import { Ticket, CheckCircle2, Clock, ArrowRight, X } from 'lucide-react';
import type { Order } from '../types';
import { Modal } from './Modal';

interface OrderSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onTrack: () => void;
}

export function OrderSuccessModal({ order, onClose, onTrack }: OrderSuccessModalProps) {
  if (!order) return null;

  const eta = order.items.reduce((m, i) => Math.max(m, i.prepTimeMinutes), 0);

  return (
    <Modal open={!!order} onClose={onClose}>
      <div className="text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 animate-pop">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-3 font-display text-xl font-extrabold text-ink">Order Placed!</h2>
        <p className="mt-1 text-sm text-slate-500">Payment confirmed via {order.paymentMethod}.</p>

        <div className="mt-4 rounded-2xl border border-saffron-200 bg-saffron-50 p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-saffron-600">
            Your Token Number
          </div>
          <div className="mt-1 flex items-center justify-center gap-2">
            <Ticket className="h-6 w-6 text-saffron-600" />
            <span className="font-display text-4xl font-extrabold text-saffron-700">#{order.token}</span>
          </div>
          <div className="mt-2 flex items-center justify-center gap-1.5 text-sm font-semibold text-saffron-700">
            <Clock className="h-4 w-4" /> Estimated wait ~{eta} mins
          </div>
          <div className="mt-1 text-xs text-saffron-600/80">
            {order.status === 'waiting' ? 'You are in the waiting list.' : 'Your order is now being prepared.'}
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={onClose}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-cream-200 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-cream-100"
          >
            <X className="h-4 w-4" /> Close
          </button>
          <button
            onClick={onTrack}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-saffron-500 py-2.5 text-sm font-bold text-white transition hover:bg-saffron-600"
          >
            Track Order <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Modal>
  );
}
