import type { OrderStatus } from '../types';

interface StatusStyle {
  label: string;
  badge: string;
  dot: string;
  ring: string;
  text: string;
}

export const STATUS_STYLES: Record<OrderStatus, StatusStyle> = {
  waiting: {
    label: 'Waiting',
    badge: 'bg-violet-100 text-violet-700 border-violet-200',
    dot: 'bg-violet-500',
    ring: 'ring-violet-200',
    text: 'text-violet-700',
  },
  preparing: {
    label: 'Preparing',
    badge: 'bg-amber-100 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
    ring: 'ring-amber-200',
    text: 'text-amber-700',
  },
  ready: {
    label: 'Ready for Pickup',
    badge: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    ring: 'ring-emerald-200',
    text: 'text-emerald-700',
  },
  completed: {
    label: 'Completed',
    badge: 'bg-slate-200 text-slate-700 border-slate-300',
    dot: 'bg-slate-500',
    ring: 'ring-slate-200',
    text: 'text-slate-600',
  },
};
