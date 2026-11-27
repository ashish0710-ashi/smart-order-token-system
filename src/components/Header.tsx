import { useState } from 'react';
import {
  ChefHat,
  LayoutGrid,
  MonitorPlay,
  BarChart3,
  RotateCcw,
  Ticket,
  Activity,
  LogOut,
  Utensils,
  ShieldCheck,
  Crown,
} from 'lucide-react';
import type { Role, Session, ViewKey } from '../types';
import { cn } from '../utils/cn';

interface HeaderProps {
  view: ViewKey;
  onView: (v: ViewKey) => void;
  onReset: () => void;
  activeToken: string | null;
  onJumpToToken: () => void;
  queuePulse: { waiting: number; preparing: number; ready: number };
  session: Session;
  onLogout: () => void;
}

const ALL_TABS: { key: ViewKey; label: string; icon: typeof LayoutGrid; roles: Role[] }[] = [
  { key: 'customer', label: 'Customer', icon: LayoutGrid, roles: ['customer', 'staff', 'owner'] },
  { key: 'kitchen', label: 'Kitchen & Stock', icon: ChefHat, roles: ['staff', 'owner'] },
  { key: 'serving', label: 'Now Serving', icon: MonitorPlay, roles: ['staff', 'owner'] },
  { key: 'analytics', label: 'Owner Analytics', icon: BarChart3, roles: ['owner'] },
];

const ROLE_META: Record<Role, { label: string; icon: typeof Utensils; chip: string }> = {
  customer: { label: 'Customer', icon: Utensils, chip: 'bg-saffron-100 text-saffron-700' },
  staff: { label: 'Staff', icon: ShieldCheck, chip: 'bg-emerald-100 text-emerald-700' },
  owner: { label: 'Owner', icon: Crown, chip: 'bg-violet-100 text-violet-700' },
};

export function Header({
  view,
  onView,
  onReset,
  activeToken,
  onJumpToToken,
  queuePulse,
  session,
  onLogout,
}: HeaderProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeLoad = queuePulse.preparing + queuePulse.ready;
  const tabs = ALL_TABS.filter((t) => t.roles.includes(session.role));
  const meta = ROLE_META[session.role];
  const RoleIcon = meta.icon;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/70 glass">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-saffron-400 to-saffron-600 text-white shadow-pop">
            <ChefHat className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="font-display text-lg font-extrabold tracking-tight text-ink">
              Campus<span className="text-saffron-500">Bites</span>
            </div>
            <div className="hidden text-[11px] font-medium text-slate-500 sm:block">
              Smart Canteen Pre-Order &amp; Token System
            </div>
          </div>
        </div>

        {/* live pulse */}
        <div className="ml-1 hidden items-center gap-2 rounded-full border border-cream-200 bg-white/70 px-3 py-1.5 md:flex">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full rounded-full bg-saffron-500 opacity-75 animate-pulseRing" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-saffron-500" />
          </span>
          <span className="text-xs font-semibold text-slate-600">
            {activeLoad} preparing
            {queuePulse.waiting > 0 && (
              <span className="text-violet-600"> · {queuePulse.waiting} waiting</span>
            )}
          </span>
          <Activity className="h-3.5 w-3.5 text-saffron-500" />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {activeToken && (
            <button
              onClick={onJumpToToken}
              className="group flex items-center gap-1.5 rounded-full border border-saffron-200 bg-saffron-50 px-3 py-1.5 text-xs font-bold text-saffron-700 transition hover:border-saffron-300 hover:bg-saffron-100"
            >
              <Ticket className="h-3.5 w-3.5" />
              <span className="tracking-wide">#{activeToken}</span>
              <span className="hidden text-[10px] font-medium text-saffron-500 group-hover:underline sm:inline">
                Track
              </span>
            </button>
          )}

          {/* user menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-full border border-cream-200 bg-white/70 py-1.5 pl-1.5 pr-2.5 transition hover:border-slate-300"
            >
              <span className={cn('grid h-7 w-7 place-items-center rounded-full', meta.chip)}>
                <RoleIcon className="h-4 w-4" />
              </span>
              <span className="hidden max-w-[120px] truncate text-xs font-semibold text-ink sm:block">
                {session.name}
              </span>
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-full z-20 mt-2 w-56 overflow-hidden rounded-2xl border border-cream-200 bg-white shadow-cardHover animate-slideUp">
                  <div className="border-b border-cream-200 px-4 py-3">
                    <div className="text-sm font-bold text-ink">{session.name}</div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold', meta.chip)}>
                        {meta.label}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setConfirmReset(true);
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-slate-600 transition hover:bg-cream-50 hover:text-ink"
                  >
                    <RotateCcw className="h-4 w-4" /> Reset Demo Data
                  </button>
                  <button
                    onClick={() => {
                      onLogout();
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2 border-t border-cream-200 px-4 py-2.5 text-left text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* tabs */}
      <div className="mx-auto max-w-7xl px-2 sm:px-4">
        <nav className="no-scrollbar flex gap-1 overflow-x-auto pb-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = view === t.key;
            return (
              <button
                key={t.key}
                onClick={() => onView(t.key)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition',
                  active
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-slate-600 hover:bg-cream-100 hover:text-ink'
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </nav>
      </div>

      {confirmReset && (
        <div className="fixed inset-0 z-[70] grid place-items-center p-4" role="dialog">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setConfirmReset(false)} />
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl animate-pop">
            <h3 className="font-display text-base font-bold text-ink">Reset all demo data?</h3>
            <p className="mt-1 text-sm text-slate-500">
              This restores the seeded menu, clears all orders &amp; tokens, and resets your active token.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setConfirmReset(false)}
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 hover:bg-cream-100"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onReset();
                  setConfirmReset(false);
                }}
                className="rounded-xl bg-saffron-500 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-saffron-600"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
