import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/features/cart/cart_math';

export interface CartSummaryProps {
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  promoCode: string | null;
  promoError: string | null;
  onApplyPromo: (code: string) => boolean;
  onClearPromo: () => void;
  onCheckout: () => void;
}

export function CartSummary({
  subtotal,
  discount,
  tax,
  total,
  promoCode,
  promoError,
  onApplyPromo,
  onClearPromo,
  onCheckout,
}: CartSummaryProps) {
  const [promoInput, setPromoInput] = useState('');

  const handleApply = (event: FormEvent) => {
    event.preventDefault();
    if (onApplyPromo(promoInput)) setPromoInput('');
  };

  return (
    <div className="space-y-4 border-t border-black/8 pt-4">
      <form onSubmit={handleApply} className="flex gap-2">
        <input
          data-testid="promo-input"
          type="text"
          value={promoInput}
          onChange={(event) => setPromoInput(event.target.value)}
          placeholder="Promo code (KROMA10)"
          className="h-9 flex-1 rounded-xl border border-black/10 bg-white px-3 text-xs text-[#111111] placeholder:text-[#8a8a8a] focus-visible:border-[#111111]"
        />
        <Button type="submit" variant="secondary" size="sm" data-testid="apply-promo-btn">
          Apply
        </Button>
      </form>
      {promoError ? <p className="text-xs text-[#737373]">{promoError}</p> : null}
      {promoCode ? (
        <div className="flex items-center justify-between text-xs text-[#111111]">
          <span>Active promo: {promoCode}</span>
          <button type="button" onClick={onClearPromo} className="cursor-pointer underline">
            Remove
          </button>
        </div>
      ) : null}

      <div className="space-y-1.5 text-sm">
        <div className="flex justify-between text-[#525252]">
          <span>Subtotal</span>
          <span className="font-mono">{formatMoney(subtotal)}</span>
        </div>
        {discount > 0 ? (
          <div className="flex justify-between text-[#111111]">
            <span>Discount</span>
            <span className="font-mono">-{formatMoney(discount)}</span>
          </div>
        ) : null}
        <div className="flex justify-between text-[#525252]">
          <span>Tax (8%)</span>
          <span className="font-mono">{formatMoney(tax)}</span>
        </div>
        <div className="flex justify-between border-t border-black/7 pt-2 font-semibold text-[#111111]">
          <span>Total</span>
          <span data-testid="cart-total" className="font-mono">
            {formatMoney(total)}
          </span>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        className="w-full"
        data-testid="proceed-checkout-btn"
        onClick={onCheckout}
      >
        Proceed to checkout
      </Button>
    </div>
  );
}
