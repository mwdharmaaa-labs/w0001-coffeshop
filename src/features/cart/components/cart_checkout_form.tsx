import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/features/cart/cart_math';

export interface CartCheckoutFormProps {
  total: number;
  onSubmit: (name: string, fulfillment: 'pickup' | 'delivery', notes: string) => void;
  onCancel: () => void;
}

export function CartCheckoutForm({ total, onSubmit, onCancel }: CartCheckoutFormProps) {
  const [name, setName] = useState('');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError('Please enter your name for the cup label.');
      return;
    }
    setError(null);
    onSubmit(name, fulfillment, notes);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-t border-black/8 pt-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-black/8 bg-[#f5f5f5] p-1">
        {(['pickup', 'delivery'] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            onClick={() => setFulfillment(mode)}
            className={`h-8 cursor-pointer rounded-lg text-xs font-semibold capitalize transition ${
              fulfillment === mode ? 'bg-[#111111] text-white' : 'text-[#525252] hover:text-[#111111]'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="checkout-name" className="text-xs font-medium text-[#525252]">
          Name for order
        </label>
        <input
          id="checkout-name"
          data-testid="checkout-name-input"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Alex Rivera"
          className="h-10 w-full rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#8a8a8a] focus-visible:border-[#111111] focus-visible:ring-2 focus-visible:ring-black/20"
        />
        {error ? <p className="text-xs font-medium text-[#111111]">{error}</p> : null}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="checkout-notes" className="text-xs font-medium text-[#525252]">
          Barista note (optional)
        </label>
        <input
          id="checkout-notes"
          type="text"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Extra hot, light ice..."
          className="h-10 w-full rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#111111] placeholder:text-[#8a8a8a] focus-visible:border-[#111111] focus-visible:ring-2 focus-visible:ring-black/20"
        />
      </div>

      <div className="flex gap-2">
        <Button variant="secondary" size="md" className="flex-1" onClick={onCancel}>
          Back
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          className="flex-1"
          data-testid="confirm-order-btn"
        >
          Pay {formatMoney(total)}
        </Button>
      </div>
    </form>
  );
}
