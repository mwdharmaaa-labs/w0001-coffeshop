export interface CartItem {
  key: string;
  id: string;
  name: string;
  category: string;
  unitPrice: number;
  quantity: number;
  options: string[];
  image: string;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  customerName: string;
  fulfillment: 'pickup' | 'delivery';
  notes: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  promoCode: string | null;
}

export interface AddCartPayload {
  id: string;
  name: string;
  category: string;
  unitPrice: number;
  options?: string[];
  image: string;
}

export interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  promoCode: string | null;
  promoError: string | null;
  isOpen: boolean;
  lastOrder: OrderRecord | null;
  orders: OrderRecord[];
  openCart: () => void;
  closeCart: () => void;
  addItem: (payload: AddCartPayload) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  applyPromo: (code: string) => boolean;
  clearPromo: () => void;
  placeOrder: (name: string, fulfillment: 'pickup' | 'delivery', notes: string) => OrderRecord;
  dismissReceipt: () => void;
  notify: (message: string) => void;
}
