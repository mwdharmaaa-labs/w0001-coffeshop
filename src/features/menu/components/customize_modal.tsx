import { X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { SelectNative } from '@/components/ui/select_native';
import { formatMoney } from '@/features/cart/cart_math';
import type { MenuItem } from '@/features/menu/fixtures/menu_data';

const SIZE_OPTIONS = [
  { value: 'regular', label: 'Regular (12 oz)', extra: 0 },
  { value: 'large', label: 'Large (16 oz)', extra: 0.9 },
];

const MILK_OPTIONS = [
  { value: 'Whole milk', label: 'Whole milk (Included)' },
  { value: 'Oat milk', label: 'Barista oat milk (+$0.75)' },
  { value: 'Almond milk', label: 'Almond milk (+$0.75)' },
  { value: 'None', label: 'No milk (Black)' },
];

const SWEETENER_OPTIONS = [
  { value: 'Unsweetened', label: 'Unsweetened' },
  { value: 'House vanilla', label: 'House vanilla (+$0.50)' },
  { value: 'Raw cane syrup', label: 'Raw cane syrup (+$0.50)' },
];

export interface CustomizeModalProps {
  item: MenuItem;
  onClose: () => void;
  onConfirm: (item: MenuItem, finalPrice: number, options: string[]) => void;
}

export function CustomizeModal({ item, onClose, onConfirm }: CustomizeModalProps) {
  const [size, setSize] = useState<'regular' | 'large'>('regular');
  const [milk, setMilk] = useState(item.dairyFree ? 'Oat milk' : 'Whole milk');
  const [sweetener, setSweetener] = useState('Unsweetened');
  const [extraShot, setExtraShot] = useState(false);

  const isDrink = item.category !== 'pastry';
  const sizeExtra = isDrink && size === 'large' ? 0.9 : 0;
  const milkExtra = isDrink && (milk === 'Oat milk' || milk === 'Almond milk') ? 0.75 : 0;
  const sweetExtra = isDrink && sweetener !== 'Unsweetened' ? 0.5 : 0;
  const shotExtra = isDrink && extraShot ? 1.25 : 0;
  const finalPrice = Number((item.price + sizeExtra + milkExtra + sweetExtra + shotExtra).toFixed(2));
  const handleAdd = () => onConfirm(
    item,
    finalPrice,
    isDrink ? [size === 'large' ? 'Large 16 oz' : 'Regular 12 oz', milk, sweetener, ...(extraShot ? ['Extra shot'] : [])] : ['Warmed fresh'],
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal backdrop"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-black/35 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        data-testid="customize-modal"
        className="relative z-10 w-full max-w-lg rounded-2xl border border-black/10 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-black/7 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#737373]">
              Customize Order
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-medium text-[#111111]">
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close customization modal"
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-black/10 hover:bg-[#f5f5f5]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-6 text-[#525252]">{item.description}</p>

        {isDrink ? (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  data-testid={`size-${opt.value}`}
                  onClick={() => setSize(opt.value as 'regular' | 'large')}
                  className={`flex h-11 cursor-pointer items-center justify-between rounded-xl border px-3.5 text-xs font-semibold transition ${
                    size === opt.value
                      ? 'border-[#111111] bg-[#111111] text-white'
                      : 'border-black/10 bg-white text-[#111111] hover:border-black/25'
                  }`}
                >
                  <span>{opt.label}</span>
                  {opt.extra > 0 ? <span className="font-mono">+${opt.extra.toFixed(2)}</span> : null}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectNative label="Milk choice" value={milk} onChange={setMilk} options={MILK_OPTIONS} />
              <SelectNative
                label="Sweetener"
                value={sweetener}
                onChange={setSweetener}
                options={SWEETENER_OPTIONS}
              />
            </div>

            <div className="rounded-xl border border-black/8 bg-[#fafafa] p-3.5">
              <Checkbox
                testId="extra-shot-checkbox"
                checked={extraShot}
                onChange={setExtraShot}
                label="Add extra espresso shot (+$1.25)"
                description="Freshly pulled ristretto for deeper crema and strength."
              />
            </div>
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-black/7 pt-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.08em] text-[#737373]">Total price</p>
            <p data-testid="customize-price" className="font-mono text-xl font-semibold text-[#111111]">
              {formatMoney(finalPrice)}
            </p>
          </div>
          <Button variant="primary" size="lg" data-testid="confirm-customize-btn" onClick={handleAdd}>
            Add to Order
          </Button>
        </div>
      </div>
    </div>
  );
}
