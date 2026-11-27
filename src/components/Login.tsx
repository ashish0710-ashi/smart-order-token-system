import { useState } from 'react';
import { ChefHat, Utensils, ShieldCheck, Crown, ArrowRight, Sparkles } from 'lucide-react';
import type { Role, Session } from '../types';
import { cn } from '../utils/cn';

interface LoginProps {
  onLogin: (session: Session) => void;
}

const ROLES: {
  key: Role;
  title: string;
  desc: string;
  icon: typeof Utensils;
  accent: string;
  ring: string;
}[] = [
  {
    key: 'customer',
    title: 'Customer',
    desc: 'Browse the menu, pre-order food, and track your token live.',
    icon: Utensils,
    accent: 'from-saffron-400 to-saffron-600',
    ring: 'ring-saffron-300',
  },
  {
    key: 'staff',
    title: 'Kitchen Staff',
    desc: 'Manage the order board, mark orders ready, and control stock.',
    icon: ShieldCheck,
    accent: 'from-emerald-400 to-emerald-600',
    ring: 'ring-emerald-300',
  },
  {
    key: 'owner',
    title: 'Canteen Owner',
    desc: 'Full access — kitchen, counter display, and sales analytics.',
    icon: Crown,
    accent: 'from-violet-400 to-violet-600',
    ring: 'ring-violet-300',
  },
];

export function Login({ onLogin }: LoginProps) {
  const [role, setRole] = useState<Role>('customer');
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);

  const nameValid = name.trim().length >= 2;
  const canSubmit = nameValid;

  const selected = ROLES.find((r) => r.key === role)!;

  const submit = () => {
    if (!nameValid) {
      setTouched(true);
      return;
    }
    onLogin({ role, name: name.trim() });
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-cream-50">
      {/* decorative blobs */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-saffron-200/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 top-1/3 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-violet-200/30 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
        {/* brand */}
        <div className="mb-7 text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-saffron-400 to-saffron-600 text-white shadow-pop">
            <ChefHat className="h-7 w-7" />
          </div>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">
            Campus<span className="text-saffron-500">Bites</span>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Smart Canteen Pre-Order &amp; Token System
          </p>
        </div>

        <div className="rounded-3xl border border-cream-200 bg-white p-5 shadow-card sm:p-6">
          <h2 className="font-display text-lg font-bold text-ink">Sign in to continue</h2>
          <p className="mt-0.5 text-sm text-slate-500">Choose your role and enter your name.</p>

          {/* role cards */}
          <div className="mt-4 space-y-2.5">
            {ROLES.map((r) => {
              const Icon = r.icon;
              const active = role === r.key;
              return (
                <button
                  key={r.key}
                  onClick={() => setRole(r.key)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition',
                    active
                      ? cn('border-transparent bg-cream-50 ring-2', r.ring)
                      : 'border-cream-200 hover:border-slate-300 hover:bg-cream-50/50'
                  )}
                >
                  <div
                    className={cn(
                      'grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-white shadow-sm',
                      r.accent
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-bold text-ink">{r.title}</div>
                    <div className="text-xs leading-snug text-slate-500">{r.desc}</div>
                  </div>
                  <div
                    className={cn(
                      'grid h-5 w-5 shrink-0 place-items-center rounded-full border-2',
                      active ? 'border-saffron-500 bg-saffron-500' : 'border-slate-300'
                    )}
                  >
                    {active && <div className="h-2 w-2 rounded-full bg-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* name */}
          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Your Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder={role === 'customer' ? 'e.g. Aarav Sharma' : 'e.g. Staff ID / Name'}
              className="w-full rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-saffron-300 focus:ring-2 focus:ring-saffron-100"
            />
            {!nameValid && touched && (
              <p className="mt-1.5 text-xs text-rose-600">Please enter your name to sign in.</p>
            )}
          </div>

          <button
            onClick={submit}
            disabled={!canSubmit}
            className={cn(
              'mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 font-bold text-white transition',
              canSubmit
                ? 'bg-saffron-500 hover:bg-saffron-600 active:scale-[0.98]'
                : 'cursor-not-allowed bg-slate-300'
            )}
          >
            Continue as {selected.title}
            <ArrowRight className="h-4.5 w-4.5" />
          </button>

          <p className="mt-3 flex items-center justify-center gap-1 text-[11px] text-slate-400">
            <Sparkles className="h-3 w-3" /> Demo login — no password needed.
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          Staff &amp; Owners get kitchen &amp; stock controls. Customers see live order tracking.
        </p>
      </div>
    </div>
  );
}
