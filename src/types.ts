export type Category =
  | 'South Indian'
  | 'Snacks & Street Food'
  | 'Meals & Combos'
  | 'Rolls & Sandwiches'
  | 'Beverages';

export type FoodIconName =
  | 'Dosa'
  | 'Disc'
  | 'Donut'
  | 'Triangle'
  | 'Burger'
  | 'Soup'
  | 'Burrito'
  | 'Sandwich'
  | 'Bowl'
  | 'CookingPot'
  | 'RiceBowl'
  | 'CupSoda'
  | 'Coffee'
  | 'GlassWater';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: Category;
  price: number;
  prepTimeMinutes: number;
  stockCount: number;
  available: boolean;
  /** aggregate units sold across completed orders */
  totalSold: number;
  /** food photo URL */
  image: string;
  /** distinct lucide icon for this dish */
  icon: FoodIconName;
}

export type OrderStatus =
  | 'waiting'
  | 'preparing'
  | 'ready'
  | 'completed';

export type PaymentMethod = 'UPI / QR' | 'Campus Smart Card' | 'Cash at Counter';

export interface OrderLine {
  itemId: string;
  name: string;
  price: number;
  qty: number;
  prepTimeMinutes: number;
}

export interface Order {
  id: string;
  token: string;
  customerName: string;
  items: OrderLine[];
  subtotal: number;
  discountPercent: number;
  discountAmount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  orderedAt: number;
  startedAt?: number;
  readyAt?: number;
  completedAt?: number;
  /** queue position assigned at creation, recomputed for waiting list */
  queuePosition?: number;
}

export type ViewKey = 'customer' | 'kitchen' | 'serving' | 'analytics';

export type Role = 'customer' | 'staff' | 'owner';

export interface Session {
  role: Role;
  name: string;
}

export interface CartLine {
  itemId: string;
  qty: number;
}
