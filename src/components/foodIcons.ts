import {
  Dosa,
  Disc,
  Donut,
  Triangle,
  Burger,
  Soup,
  Burrito,
  Sandwich,
  Bowl,
  CookingPot,
  RiceBowl,
  CupSoda,
  Coffee,
  GlassWater,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { FoodIconName } from '../types';

export const FOOD_ICONS: Record<FoodIconName, LucideIcon> = {
  Dosa,
  Disc,
  Donut,
  Triangle,
  Burger,
  Soup,
  Burrito,
  Sandwich,
  Bowl,
  CookingPot,
  RiceBowl,
  CupSoda,
  Coffee,
  GlassWater,
};

export function getFoodIcon(name: FoodIconName): LucideIcon {
  return FOOD_ICONS[name] ?? Utensils;
}
