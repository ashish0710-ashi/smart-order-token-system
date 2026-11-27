import type { Category } from '../types';
import {
  Soup,
  Flame,
  UtensilsCrossed,
  Sandwich,
  Coffee,
  type LucideIcon,
} from 'lucide-react';

interface CategoryStyle {
  icon: LucideIcon;
  /** gradient header background */
  gradient: string;
  /** solid icon chip bg */
  chip: string;
  /** accent text */
  text: string;
  emoji: string;
}

export const CATEGORY_STYLES: Record<Category, CategoryStyle> = {
  'South Indian': {
    icon: Soup,
    gradient: 'from-amber-400 via-orange-400 to-orange-500',
    chip: 'bg-orange-500',
    text: 'text-orange-700',
    emoji: '\uD83E\uDDED',
  },
  'Snacks & Street Food': {
    icon: Flame,
    gradient: 'from-rose-400 via-red-400 to-orange-500',
    chip: 'bg-red-500',
    text: 'text-red-700',
    emoji: '\uD83C\uDF5F',
  },
  'Meals & Combos': {
    icon: UtensilsCrossed,
    gradient: 'from-emerald-400 via-green-500 to-teal-600',
    chip: 'bg-emerald-600',
    text: 'text-emerald-700',
    emoji: '\uD83C\uDF5C',
  },
  'Rolls & Sandwiches': {
    icon: Sandwich,
    gradient: 'from-yellow-400 via-amber-400 to-orange-400',
    chip: 'bg-amber-500',
    text: 'text-amber-700',
    emoji: '\uD83E\uDD6F',
  },
  Beverages: {
    icon: Coffee,
    gradient: 'from-sky-400 via-cyan-400 to-blue-500',
    chip: 'bg-sky-500',
    text: 'text-sky-700',
    emoji: '\u2615',
  },
};
