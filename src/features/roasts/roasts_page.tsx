import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { SelectNative } from '@/components/ui/select_native';
import { useCart } from '@/features/cart/cart_context';
import { formatMoney } from '@/features/cart/cart_math';
import {
  BAG_SIZES,
  GRIND_OPTIONS,
  ROAST_LEVEL_OPTIONS,
  ROAST_PRODUCTS,
} from '@/features/roasts/fixtures/roasts_data';

export function RoastsPage() {
  const { addItem } = useCart();
  const [level, setLevel] = useState('all');
  const [grindMap, setGrindMap] = useState<Record<string, string>>({});
  const [sizeMap, setSizeMap] = useState<Record<string, string>>({});

  const visible = ROAST_PRODUCTS.filter((item) => level === 'all' || item.level === level);

  return (
    <div data-page="roasts" className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#737373]">
            Whole Bean Shop
          </p>
          <h1 className="mt-1 font-[var(--font-display)] text-3xl font-medium tracking-tight text-[#111111] sm:text-4xl">
            Single-origin roasts
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#525252]">
            Sealed in recyclable matte bags within 24 hours of roasting. Choose grind and bag size.
          </p>
        </div>

        <SelectNative
          label="Roast level"
          testId="roast-level-select"
          value={level}
          onChange={setLevel}
          options={ROAST_LEVEL_OPTIONS}
          className="w-full sm:w-56"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {visible.map((roast) => {
          const selectedGrind = grindMap[roast.id] ?? 'Whole bean';
          const selectedSize = sizeMap[roast.id] ?? '250g';
          const sizeMeta = BAG_SIZES.find((s) => s.value === selectedSize) ?? BAG_SIZES[0];
          const computedPrice = Number((roast.basePrice * sizeMeta.multiplier).toFixed(2));

          return (
            <Card key={roast.id} className="overflow-hidden">
              <div className="aspect-[16/9] border-b border-black/6 bg-[#f5f5f5]">
                <img src={roast.image} alt={roast.name} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge variant="verified">{roast.level} roast</Badge>
                  <span className="font-mono text-[11px] text-[#737373]">
                    {roast.altitude} | {roast.process}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#111111]">{roast.name}</h2>
                  <p className="mt-0.5 text-xs text-[#737373]">{roast.origin}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {roast.notes.map((note) => (
                    <Badge key={note} variant="chip">
                      {note}
                    </Badge>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-black/7 pt-4 sm:grid-cols-2">
                  <SelectNative
                    label="Grind"
                    value={selectedGrind}
                    onChange={(val) => setGrindMap((prev) => ({ ...prev, [roast.id]: val }))}
                    options={GRIND_OPTIONS}
                  />
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-medium text-[#525252]">Bag size</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {BAG_SIZES.map((sz) => (
                        <button
                          key={sz.value}
                          type="button"
                          onClick={() => setSizeMap((prev) => ({ ...prev, [roast.id]: sz.value }))}
                          className={`h-10 cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            selectedSize === sz.value
                              ? 'border-[#111111] bg-[#111111] text-white'
                              : 'border-black/10 bg-white text-[#111111] hover:border-black/25'
                          }`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-black/7 pt-4">
                  <span className="font-mono text-lg font-semibold text-[#111111]">
                    {formatMoney(computedPrice)}
                  </span>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() =>
                      addItem({
                        id: `${roast.id}-${selectedSize}`,
                        name: roast.name,
                        category: 'roast',
                        unitPrice: computedPrice,
                        options: [selectedSize, selectedGrind],
                        image: roast.image,
                      })
                    }
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add bag
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
