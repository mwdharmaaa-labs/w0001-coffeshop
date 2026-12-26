import { Minus, Plus, Trash2 } from 'lucide-react';
import { formatMoney } from '@/features/cart/cart_math';
import type { CartItem } from '@/features/cart/cart.types';

export interface CartItemRowProps {
  item: CartItem;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
}

export function CartItemRow({ item, onUpdateQty, onRemove }: CartItemRowProps) {
  return (
    <li className="flex gap-3 rounded-xl border border-black/8 bg-[#fafafa] p-3">
      <img
        src={item.image}
        alt={item.name}
        className="h-16 w-16 shrink-0 rounded-lg border border-black/6 object-cover"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="truncate text-sm font-semibold text-[#111111]">{item.name}</p>
          <button
            type="button"
            aria-label={`Remove ${item.name}`}
            onClick={() => onRemove(item.key)}
            className="cursor-pointer text-[#737373] transition hover:text-[#111111]"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        {item.options.length > 0 ? (
          <p className="mt-0.5 text-[11px] text-[#737373]">{item.options.join(', ')}</p>
        ) : null}
        <div className="mt-2 flex items-center justify-between">
          <div className="inline-flex items-center rounded-lg border border-black/10 bg-white">
            <button
              type="button"
              aria-label={`Decrease quantity of ${item.name}`}
              onClick={() => onUpdateQty(item.key, -1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#111111] hover:bg-[#f5f5f5]"
            >
              <Minus className="h-3 w-3" aria-hidden="true" />
            </button>
            <span className="w-7 text-center font-mono text-xs font-semibold">{item.quantity}</span>
            <button
              type="button"
              aria-label={`Increase quantity of ${item.name}`}
              onClick={() => onUpdateQty(item.key, 1)}
              className="flex h-7 w-7 cursor-pointer items-center justify-center text-[#111111] hover:bg-[#f5f5f5]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
          <span className="font-mono text-xs font-semibold text-[#111111]">
            {formatMoney(item.unitPrice * item.quantity)}
          </span>
        </div>
      </div>
    </li>
  );
}
