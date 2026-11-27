import { useState } from 'react';
import { PartyPopper, X, Percent } from 'lucide-react';
import { FESTIVE_OFFER } from '../seed';

interface OfferBannerProps {
  /** discount percent currently applied */
  percent: number;
}

export function OfferBanner({ percent }: OfferBannerProps) {
  const [open, setOpen] = useState(true);
  if (!open) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6">
      <div className="relative flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-saffron-500 via-orange-500 to-rose-500 px-4 py-3 text-white shadow-pop">
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_15%_50%,white_1.5px,transparent_1.5px)] [background-size:18px_18px]" />
        <div className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/20 backdrop-blur-sm">
          <PartyPopper className="h-5 w-5" />
        </div>
        <div className="relative flex-1">
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-extrabold tracking-wide sm:text-base">
              {FESTIVE_OFFER.label}
            </span>
            <span className="inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-saffron-600">
              <Percent className="h-2.5 w-2.5" /> {percent}% OFF
            </span>
          </div>
          <p className="text-xs text-white/90 sm:text-sm">{FESTIVE_OFFER.description}</p>
        </div>
        <button
          onClick={() => setOpen(false)}
          aria-label="Dismiss offer"
          className="relative grid h-7 w-7 shrink-0 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/30"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
