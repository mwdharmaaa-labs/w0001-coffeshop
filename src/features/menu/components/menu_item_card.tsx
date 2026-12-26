import { Plus, SlidersHorizontal, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatMoney } from '@/features/cart/cart_math';
import type { MenuItem } from '@/features/menu/fixtures/menu_data';

export interface MenuItemCardProps {
  item: MenuItem;
  onCustomize: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function MenuItemCard({ item, onCustomize, onQuickAdd }: MenuItemCardProps) {
  return (
    <Card interactive className="flex flex-col overflow-hidden">
      <div className="aspect-[4/3] overflow-hidden border-b border-black/6 bg-[#f5f5f5]">
        <img
          src={item.image}
          alt={item.name}
          className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="chip">{item.category}</Badge>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#18181b]">
              <Star className="h-3.5 w-3.5 fill-[#18181b] text-[#18181b]" aria-hidden="true" />
              {item.rating.toFixed(1)}
            </span>
          </div>
          <h2 className="mt-3 text-lg font-semibold text-[#111111]">{item.name}</h2>
          <p className="mt-1.5 text-xs leading-5 text-[#525252]">{item.description}</p>
        </div>

        <div className="mt-5 flex items-center justify-between gap-2 border-t border-black/7 pt-4">
          <span className="font-mono text-base font-semibold text-[#111111]">
            {formatMoney(item.price)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              data-testid={`customize-${item.id}`}
              onClick={() => onCustomize(item)}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Customize
            </Button>
            <Button
              variant="primary"
              size="sm"
              data-testid={`add-${item.id}`}
              onClick={() => onQuickAdd(item)}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
