import { useState } from 'react';
import type { MenuItem } from '../types';
import { CATEGORY_STYLES } from './categoryStyles';
import { getFoodIcon } from './foodIcons';
import { cn } from '../utils/cn';

interface FoodThumbProps {
  item: MenuItem;
  className?: string;
  iconClassName?: string;
}

/** Square thumbnail that shows the food photo, falling back to the dish icon on error. */
export function FoodThumb({ item, className, iconClassName }: FoodThumbProps) {
  const [imgOk, setImgOk] = useState(true);
  const style = CATEGORY_STYLES[item.category];
  const Icon = getFoodIcon(item.icon);

  if (imgOk) {
    return (
      <img
        src={item.image}
        alt={item.name}
        loading="lazy"
        onError={() => setImgOk(false)}
        className={cn('shrink-0 object-cover', className)}
      />
    );
  }

  return (
    <div
      className={cn(
        'shrink-0 place-items-center bg-gradient-to-br text-white/90',
        style.gradient,
        className
      )}
    >
      <Icon className={cn('h-1/2 w-1/2', iconClassName)} />
    </div>
  );
}
