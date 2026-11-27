import { useCallback, useEffect, useState } from 'react';
import type { MenuItem, Order, OrderStatus, PaymentMethod } from '../types';
import { SEED_MENU, KITCHEN_CAPACITY } from '../seed';

const MENU_KEY = 'cb_menu_v1';
const ORDERS_KEY = 'cb_orders_v1';
const TOKEN_SEQ_KEY = 'cb_tokenseq_v1';
const ACTIVE_TOKEN_KEY = 'cb_active_token_v1';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
}

function generateToken(seq: number): string {
  return `T-${(100 + seq).toString()}`;
}

export interface NewOrderInput {
  customerName: string;
  lines: { item: MenuItem; qty: number }[];
  paymentMethod: PaymentMethod;
  discountPercent: number;
}

export function useCanteenStore() {
  const [menu, setMenu] = useState<MenuItem[]>(() => load(MENU_KEY, SEED_MENU));
  const [orders, setOrders] = useState<Order[]>(() => load(ORDERS_KEY, []));
  const [tokenSeq, setTokenSeq] = useState<number>(() => load(TOKEN_SEQ_KEY, 100));
  const [activeToken, setActiveToken] = useState<string | null>(() =>
    load<string | null>(ACTIVE_TOKEN_KEY, null)
  );
  const [now, setNow] = useState<number>(Date.now());

  // live ticking clock for elapsed timers / ETAs
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  // persistence
  useEffect(() => save(MENU_KEY, menu), [menu]);
  useEffect(() => save(ORDERS_KEY, orders), [orders]);
  useEffect(() => save(TOKEN_SEQ_KEY, tokenSeq), [tokenSeq]);
  useEffect(() => save(ACTIVE_TOKEN_KEY, activeToken), [activeToken]);

  const resetDemoData = useCallback(() => {
    setMenu(SEED_MENU.map((m) => ({ ...m })));
    setOrders([]);
    setTokenSeq(100);
    setActiveToken(null);
  }, []);

  const placeOrder = useCallback(
    (input: NewOrderInput): Order => {
      const nextSeq = tokenSeq + 1;
      const token = generateToken(nextSeq);

      const lines = input.lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: item.price,
        qty,
        prepTimeMinutes: item.prepTimeMinutes,
      }));
      const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
      const discountAmount = Math.round((subtotal * input.discountPercent) / 100);
      const total = subtotal - discountAmount;

      // deduct stock
      setMenu((prev) =>
        prev.map((m) => {
          const ordered = lines.find((l) => l.itemId === m.id);
          if (!ordered) return m;
          const newStock = Math.max(0, m.stockCount - ordered.qty);
          return { ...m, stockCount: newStock, available: newStock > 0 ? m.available : false };
        })
      );

      // decide waiting vs preparing based on active preparing capacity
      const activePreparing = orders.filter((o) => o.status === 'preparing').length;
      const status: OrderStatus =
        activePreparing >= KITCHEN_CAPACITY ? 'waiting' : 'preparing';

      const order: Order = {
        id: `o_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        token,
        customerName: input.customerName.trim() || 'Guest',
        items: lines,
        subtotal,
        discountPercent: input.discountPercent,
        discountAmount,
        total,
        status,
        paymentMethod: input.paymentMethod,
        orderedAt: Date.now(),
        startedAt: status === 'preparing' ? Date.now() : undefined,
      };

      setOrders((prev) => [...prev, order]);
      setTokenSeq(nextSeq);
      setActiveToken(token);
      return order;
    },
    [tokenSeq, orders]
  );

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const patch: Partial<Order> = { status };
        if (status === 'preparing' && !o.startedAt) patch.startedAt = Date.now();
        if (status === 'ready') patch.readyAt = Date.now();
        if (status === 'completed') patch.completedAt = Date.now();
        return { ...o, ...patch };
      })
    );

    // auto-promote next waiting order into preparing when a slot frees
    if (status === 'ready' || status === 'completed') {
      setOrders((prev) => {
        const stillPreparing = prev.filter(
          (o) => o.id !== orderId && o.status === 'preparing'
        ).length;
        if (stillPreparing >= KITCHEN_CAPACITY) return prev;
        const nextWaiting = prev.find((o) => o.status === 'waiting');
        if (!nextWaiting) return prev;
        return prev.map((o) =>
          o.id === nextWaiting.id
            ? { ...o, status: 'preparing', startedAt: Date.now() }
            : o
        );
      });
    }
  }, []);

  // stock controls
  const setItemAvailable = useCallback((itemId: string, available: boolean) => {
    setMenu((prev) =>
      prev.map((m) => (m.id === itemId ? { ...m, available, stockCount: available && m.stockCount === 0 ? 10 : m.stockCount } : m))
    );
  }, []);

  const adjustStock = useCallback((itemId: string, delta: number) => {
    setMenu((prev) =>
      prev.map((m) => {
        if (m.id !== itemId) return m;
        const newStock = Math.max(0, m.stockCount + delta);
        return { ...m, stockCount: newStock, available: newStock > 0 ? m.available : false };
      })
    );
  }, []);

  const setActiveTokenId = useCallback((t: string | null) => setActiveToken(t), []);

  const completeOrder = useCallback((orderId: string) => {
    setOrders((prev) => {
      const order = prev.find((o) => o.id === orderId);
      if (!order || order.status === 'completed') return prev;
      const completedAt = Date.now();
      // increment totalSold
      setMenu((m) =>
        m.map((item) => {
          const sold = order.items.find((l) => l.itemId === item.id);
          return sold ? { ...item, totalSold: item.totalSold + sold.qty } : item;
        })
      );
      return prev.map((o) =>
        o.id === orderId ? { ...o, status: 'completed', completedAt } : o
      );
    });
    // promote next waiting
    setOrders((prev) => {
      const preparing = prev.filter((o) => o.status === 'preparing').length;
      if (preparing >= KITCHEN_CAPACITY) return prev;
      const nextWaiting = prev.find((o) => o.status === 'waiting');
      if (!nextWaiting) return prev;
      return prev.map((o) =>
        o.id === nextWaiting.id
          ? { ...o, status: 'preparing', startedAt: Date.now() }
          : o
      );
    });
  }, []);

  return {
    menu,
    orders,
    tokenSeq,
    activeToken,
    now,
    resetDemoData,
    placeOrder,
    updateOrderStatus,
    completeOrder,
    setItemAvailable,
    adjustStock,
    setActiveTokenId,
  };
}

export type CanteenStore = ReturnType<typeof useCanteenStore>;
