import { useMemo } from 'react';
import { Bell, ChefHat, Hourglass, CheckCircle2, MonitorPlay, Clock } from 'lucide-react';
import type { Order } from '../types';
import { cn } from '../utils/cn';
import { formatDuration } from '../utils/format';

interface NowServingProps {
  orders: Order[];
  now: number;
}

export function NowServing({ orders, now }: NowServingProps) {
  const ready = orders.filter((o) => o.status === 'ready').sort((a, b) => (a.readyAt ?? 0) - (b.readyAt ?? 0));
  const preparing = orders
    .filter((o) => o.status === 'preparing')
    .sort((a, b) => a.orderedAt - b.orderedAt);
  const waiting = orders.filter((o) => o.status === 'waiting').sort((a, b) => a.orderedAt - b.orderedAt);
  const recentDone = useMemo(
    () =>
      orders
        .filter((o) => o.status === 'completed')
        .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0))
        .slice(0, 6),
    [orders]
  );

  const tickerTokens = [...waiting.map((o) => o.token), ...recentDone.map((o) => o.token)];

  return (
    <div className="min-h-[calc(100vh-160px)] bg-ink p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        {/* header */}
        <div className="mb-5 flex items-center justify-between rounded-2xl bg-white/10 px-5 py-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <MonitorPlay className="h-7 w-7 text-saffron-400" />
            <div>
              <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Now Serving
              </h1>
              <p className="text-xs text-white/60">CampusBites Counter Display</p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-white">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-saffron-400 opacity-75 animate-pulseRing" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-saffron-400" />
            </span>
            <span className="text-sm font-semibold">Live</span>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          {/* Ready for pickup */}
          <Panel
            title="Ready for Pickup"
            icon={Bell}
            accentClass="border-emerald-500/40 bg-emerald-500/10"
            titleClass="text-emerald-300"
            count={ready.length}
          >
            {ready.length === 0 ? (
              <MonitorEmpty text="No orders ready yet." />
            ) : (
              <div className="space-y-2.5">
                {ready.map((o) => (
                  <div
                    key={o.id}
                    className="rounded-2xl border border-emerald-400/40 bg-emerald-500 px-4 py-3 text-ink shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-3xl font-extrabold">#{o.token}</span>
                      <Bell className="h-5 w-5 animate-pulse" />
                    </div>
                    <div className="mt-1 text-lg font-bold">{o.customerName}</div>
                    <div className="text-xs font-medium opacity-80">
                      Ready {formatDuration(now - (o.readyAt ?? 0))} ago
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          {/* Preparing */}
          <Panel
            title="Proceeding / Preparing"
            icon={ChefHat}
            accentClass="border-amber-500/40 bg-amber-500/10"
            titleClass="text-amber-300"
            count={preparing.length}
          >
            {preparing.length === 0 ? (
              <MonitorEmpty text="Kitchen is idle." />
            ) : (
              <div className="space-y-2.5">
                {preparing.map((o) => {
                  const totalPrep = o.items.reduce((m, i) => Math.max(m, i.prepTimeMinutes), 0) * 60 * 1000;
                  const elapsed = now - (o.startedAt ?? o.orderedAt);
                  const remaining = Math.max(0, Math.ceil((totalPrep - elapsed) / 60000));
                  return (
                    <div
                      key={o.id}
                      className="rounded-2xl border border-amber-400/40 bg-amber-400 px-4 py-3 text-ink"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-display text-2xl font-extrabold">#{o.token}</span>
                        <span className="rounded-full bg-ink/20 px-2 py-0.5 text-xs font-bold">
                          ~{remaining}m
                        </span>
                      </div>
                      <div className="mt-1 text-base font-bold">{o.customerName}</div>
                      <div className="text-xs font-medium opacity-80">
                        {o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          {/* Waiting + recent completed ticker */}
          <Panel
            title="Waiting & Recently Completed"
            icon={Hourglass}
            accentClass="border-violet-500/40 bg-violet-500/10"
            titleClass="text-violet-300"
            count={waiting.length + recentDone.length}
          >
            <div className="space-y-3">
              <div>
                <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-violet-200/80">
                  Waiting List
                </div>
                {waiting.length === 0 ? (
                  <p className="text-xs text-white/50">No queued orders.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {waiting.map((o, i) => (
                      <span
                        key={o.id}
                        className="rounded-lg bg-violet-500 px-2.5 py-1 text-sm font-bold text-white"
                      >
                        {i + 1}. #{o.token}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="border-t border-white/10 pt-2.5">
                <div className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-white/60">
                  <CheckCircle2 className="h-3 w-3" /> Recently Completed
                </div>
                {recentDone.length === 0 ? (
                  <p className="text-xs text-white/50">No recent deliveries.</p>
                ) : (
                  <div className="space-y-1.5">
                    {recentDone.map((o) => (
                      <div
                        key={o.id}
                        className="flex items-center justify-between rounded-lg bg-white/5 px-2.5 py-1.5 text-sm text-white"
                      >
                        <span className="font-semibold">#{o.token}</span>
                        <span className="text-xs text-white/60">{o.customerName}</span>
                        <span className="flex items-center gap-1 text-xs text-white/70">
                          <Clock className="h-3 w-3" />
                          {formatDuration((o.completedAt ?? 0) - o.orderedAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Panel>
        </div>

        {/* marquee ticker */}
        {tickerTokens.length > 0 && (
          <div className="mt-5 overflow-hidden rounded-2xl bg-white/10 py-2.5">
            <div className="flex w-max animate-marquee gap-8 whitespace-nowrap px-4 text-white/80">
              {[...tickerTokens, ...tickerTokens].map((t, i) => (
                <span key={i} className="text-sm font-semibold">
                  Token #{t}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Panel({
  title,
  icon: Icon,
  accentClass,
  titleClass,
  count,
  children,
}: {
  title: string;
  icon: typeof Bell;
  accentClass: string;
  titleClass: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className={cn('rounded-2xl border p-4', accentClass)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className={cn('h-5 w-5', titleClass)} />
          <h2 className={cn('font-display text-lg font-bold', titleClass)}>{title}</h2>
        </div>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-sm font-bold text-white">{count}</span>
      </div>
      {children}
    </section>
  );
}

function MonitorEmpty({ text }: { text: string }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-white/15 py-10 text-center text-sm text-white/50">
      {text}
    </div>
  );
}
