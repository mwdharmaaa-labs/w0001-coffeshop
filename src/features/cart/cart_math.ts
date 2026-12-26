import type { CartItem } from '@/features/cart/cart.types';

export const CART_STORAGE_KEY = 'kroma_cart_v1';
export const ORDERS_STORAGE_KEY = 'kroma_orders_v1';
export const TAX_RATE = 0.08;

export const PROMO_CODES: Record<string, number> = {
  KROMA10: 0.1,
  FIRSTCUP: 0.15,
};

export function readLocalStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function calculateTotals(items: CartItem[], promoCode: string | null) {
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountRate = promoCode ? (PROMO_CODES[promoCode] ?? 0) : 0;
  const discount = Number((subtotal * discountRate).toFixed(2));
  const tax = Number(((subtotal - discount) * TAX_RATE).toFixed(2));
  const total = Number((subtotal - discount + tax).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { subtotal, discount, tax, total, itemCount };
}

export function formatMoney(value: number): string {
  return `$${value.toFixed(2)}`;
}
