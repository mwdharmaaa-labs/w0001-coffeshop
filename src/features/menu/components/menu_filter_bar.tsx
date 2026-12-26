import { Search, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { RangeSlider } from '@/components/ui/range_slider';
import { SelectNative } from '@/components/ui/select_native';
import { SelectPopover } from '@/components/ui/select_popover';
import { MENU_CATEGORIES, MENU_SORT_OPTIONS } from '@/features/menu/fixtures/menu_data';

export interface MenuFilterBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  sortBy: string;
  onSortChange: (value: string) => void;
  icedOnly: boolean;
  onIcedOnlyChange: (value: boolean) => void;
  dairyFreeOnly: boolean;
  onDairyFreeOnlyChange: (value: boolean) => void;
  decafOnly: boolean;
  onDecafOnlyChange: (value: boolean) => void;
  maxPrice: number;
  onMaxPriceChange: (value: number) => void;
}

export function MenuFilterBar(props: MenuFilterBarProps) {
  return (
    <div className="rounded-2xl border border-black/8 bg-white p-5 sm:p-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5 lg:col-span-2">
          <label htmlFor="menu-search" className="text-xs font-medium text-[#525252]">
            Search menu
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]"
              aria-hidden="true"
            />
            <input
              id="menu-search"
              data-testid="menu-search"
              type="text"
              value={props.query}
              onChange={(event) => props.onQueryChange(event.target.value)}
              placeholder="Search latte, pour-over, croissant..."
              className="h-10 w-full rounded-xl border border-black/10 bg-white pr-9 pl-10 text-sm text-[#111111] placeholder:text-[#8a8a8a] hover:border-black/25 focus-visible:border-[#111111] focus-visible:ring-2 focus-visible:ring-black/20"
            />
            {props.query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => props.onQueryChange('')}
                className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-[#737373] hover:bg-black/5 hover:text-[#111111]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>

        <SelectPopover
          label="Category"
          testId="menu-category-select"
          value={props.category}
          onChange={props.onCategoryChange}
          options={MENU_CATEGORIES}
        />

        <SelectNative
          label="Sort by"
          testId="menu-sort-select"
          value={props.sortBy}
          onChange={props.onSortChange}
          options={MENU_SORT_OPTIONS}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 items-center gap-4 border-t border-black/7 pt-5 md:grid-cols-4">
        <Checkbox
          testId="filter-iced"
          checked={props.icedOnly}
          onChange={props.onIcedOnlyChange}
          label="Iced only"
        />
        <Checkbox
          testId="filter-dairy-free"
          checked={props.dairyFreeOnly}
          onChange={props.onDairyFreeOnlyChange}
          label="Dairy-free"
        />
        <Checkbox
          testId="filter-decaf"
          checked={props.decafOnly}
          onChange={props.onDecafOnlyChange}
          label="Decaf only"
        />
        <RangeSlider
          testId="filter-max-price"
          label="Max price"
          value={props.maxPrice}
          min={4}
          max={10}
          step={0.5}
          unit=" USD"
          onChange={props.onMaxPriceChange}
        />
      </div>
    </div>
  );
}
