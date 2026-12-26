import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ToastBanner } from '@/components/ui/toast_banner';
import {
  CART_STORAGE_KEY,
  ORDERS_STORAGE_KEY,
  PROMO_CODES,
  calculateTotals,
  readLocalStorage,
} from '@/features/cart/cart_math';
import type {
  AddCartPayload,
  CartContextValue,
  CartItem,
  OrderRecord,
} from '@/features/cart/cart.types';

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readLocalStorage(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readLocalStorage(ORDERS_STORAGE_KEY, []),
  );
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  const notify = (message: string) => {
    setToast(message);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setToast(null), 2400);
  };

  const totals = useMemo(() => calculateTotals(items, promoCode), [items, promoCode]);

  const addItem = (payload: AddCartPayload) => {
    const opts = payload.options ?? [];
    const key = `${payload.id}::${opts.join('|')}`;
    setLastOrder(null);
    setItems((prev) => {
      const existing = prev.find((entry) => entry.key === key);
      if (existing) {
        return prev.map((entry) =>
          entry.key === key ? { ...entry, quantity: entry.quantity + 1 } : entry,
        );
      }
      return [...prev, { ...payload, key, options: opts, quantity: 1 }];
    });
    notify(`Added ${payload.name} to cart`);
  };

  const updateQuantity = (key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((entry) => (entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry))
        .filter((entry) => entry.quantity > 0),
    );
  };

  const removeItem = (key: string) => setItems((prev) => prev.filter((e) => e.key !== key));

  const applyPromo = (code: string) => {
    const normalized = code.trim().toUpperCase();
    if (PROMO_CODES[normalized]) {
      setPromoCode(normalized);
      setPromoError(null);
      notify(`Promo ${normalized} applied`);
      return true;
    }
    setPromoCode(null);
    setPromoError('Invalid promo code. Try KROMA10.');
    return false;
  };

  const placeOrder = (name: string, fulfillment: 'pickup' | 'delivery', notes: string) => {
    const order: OrderRecord = {
      orderId: `KR-${String(Math.floor(10000 + Math.random() * 89999))}`,
      createdAt: new Date().toISOString(),
      customerName: name.trim(),
      fulfillment,
      notes: notes.trim(),
      items: [...items],
      subtotal: totals.subtotal,
      discount: totals.discount,
      tax: totals.tax,
      total: totals.total,
      promoCode,
    };
    setOrders((prev) => [order, ...prev].slice(0, 10));
    setLastOrder(order);
    setItems([]);
    setPromoCode(null);
    setPromoError(null);
    notify(`Order ${order.orderId} confirmed`);
    return order;
  };

  return (
    <CartContext.Provider
      value={{
        items, ...totals, promoCode, promoError, isOpen, lastOrder, orders,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem, updateQuantity, removeItem, applyPromo,
        clearPromo: () => { setPromoCode(null); setPromoError(null); },
        placeOrder,
        dismissReceipt: () => setLastOrder(null),
        notify,
      }}
    >
      {children}
      <ToastBanner message={toast} onDismiss={() => setToast(null)} />
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
