import { CheckCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/features/cart/cart_math';
import type { OrderRecord } from '@/features/cart/cart.types';

export interface CartReceiptProps {
  order: OrderRecord;
  onDone: () => void;
}

export function CartReceipt({ order, onDone }: CartReceiptProps) {
  return (
    <div data-testid="order-receipt" className="flex flex-1 flex-col justify-between py-6">
      <div className="space-y-5">
        <div className="flex flex-col items-center rounded-2xl border border-black/8 bg-[#fafafa] px-5 py-6 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#111111] text-white">
            <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 font-[var(--font-display)] text-2xl font-medium text-[#111111]">
            Order confirmed
          </h3>
          <p className="mt-1 text-xs text-[#737373]">
            Prepared fresh for {order.customerName} ({order.fulfillment}).
          </p>
          <Badge variant="chip" className="mt-3 font-mono">
            {order.orderId}
          </Badge>
        </div>

        <ul className="space-y-2 border-y border-black/7 py-4 text-sm">
          {order.items.map((item) => (
            <li key={item.key} className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-[#111111]">
                  {item.quantity}x {item.name}
                </p>
                {item.options.length > 0 ? (
                  <p className="text-xs text-[#737373]">{item.options.join(', ')}</p>
                ) : null}
              </div>
              <span className="font-mono text-xs text-[#111111]">
                {formatMoney(item.unitPrice * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-[#525252]">
            <span>Subtotal</span>
            <span className="font-mono">{formatMoney(order.subtotal)}</span>
          </div>
          {order.discount > 0 ? (
            <div className="flex justify-between text-[#111111]">
              <span>Promo ({order.promoCode})</span>
              <span className="font-mono">-{formatMoney(order.discount)}</span>
            </div>
          ) : null}
          <div className="flex justify-between text-[#525252]">
            <span>Tax (8%)</span>
            <span className="font-mono">{formatMoney(order.tax)}</span>
          </div>
          <div className="flex justify-between border-t border-black/7 pt-2 font-semibold text-[#111111]">
            <span>Total paid</span>
            <span className="font-mono">{formatMoney(order.total)}</span>
          </div>
        </div>
      </div>

      <Button variant="primary" size="lg" className="mt-6 w-full" onClick={onDone}>
        Continue browsing
      </Button>
    </div>
  );
}
