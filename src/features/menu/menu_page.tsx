import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCart } from '@/features/cart/cart_context';
import { CustomizeModal } from '@/features/menu/components/customize_modal';
import { MenuFilterBar } from '@/features/menu/components/menu_filter_bar';
import { MenuItemCard } from '@/features/menu/components/menu_item_card';
import { MENU_ITEMS, type MenuItem } from '@/features/menu/fixtures/menu_data';

export function MenuPage() {
  const { addItem } = useCart();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [icedOnly, setIcedOnly] = useState(false);
  const [dairyFreeOnly, setDairyFreeOnly] = useState(false);
  const [decafOnly, setDecafOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState(10);
  const [customizing, setCustomizing] = useState<MenuItem | null>(null);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = MENU_ITEMS.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (icedOnly && !item.isIced) return false;
      if (dairyFreeOnly && !item.dairyFree) return false;
      if (decafOnly && !item.caffeineFree) return false;
      if (item.price > maxPrice) return false;
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
    });
    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return b.rating - a.rating;
    });
  }, [query, category, sortBy, icedOnly, dairyFreeOnly, decafOnly, maxPrice]);

  const handleReset = () => {
    setQuery('');
    setCategory('all');
    setSortBy('popular');
    setIcedOnly(false);
    setDairyFreeOnly(false);
    setDecafOnly(false);
    setMaxPrice(10);
  };

  return (
    <div data-page="menu" className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#737373]">
          Order Online
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-3xl font-medium tracking-tight text-[#111111] sm:text-4xl">
          Cafe menu
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#525252]">
          Every drink is pulled to order. Customize size, milk, and espresso strength before adding
          to your cart.
        </p>
      </div>

      <MenuFilterBar
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
        icedOnly={icedOnly}
        onIcedOnlyChange={setIcedOnly}
        dairyFreeOnly={dairyFreeOnly}
        onDairyFreeOnlyChange={setDairyFreeOnly}
        decafOnly={decafOnly}
        onDecafOnlyChange={setDecafOnly}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
      />

      {items.length === 0 ? (
        <Card tone="muted" className="flex flex-col items-center px-6 py-14 text-center">
          <p className="text-base font-semibold text-[#111111]">No menu items match your filters</p>
          <p className="mt-1 text-sm text-[#737373]">Try widening the price range or clearing toggles.</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={handleReset}>
            Reset filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              onCustomize={setCustomizing}
              onQuickAdd={(entry) =>
                addItem({
                  id: entry.id,
                  name: entry.name,
                  category: entry.category,
                  unitPrice: entry.price,
                  image: entry.image,
                })
              }
            />
          ))}
        </div>
      )}

      {customizing ? (
        <CustomizeModal
          item={customizing}
          onClose={() => setCustomizing(null)}
          onConfirm={(item, finalPrice, options) => {
            addItem({
              id: item.id,
              name: item.name,
              category: item.category,
              unitPrice: finalPrice,
              options,
              image: item.image,
            });
            setCustomizing(null);
          }}
        />
      ) : null}
    </div>
  );
}
