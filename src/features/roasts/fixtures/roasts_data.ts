export type RoastLevel = 'all' | 'light' | 'medium' | 'dark';

export interface RoastProduct {
  id: string;
  name: string;
  origin: string;
  level: Exclude<RoastLevel, 'all'>;
  altitude: string;
  process: string;
  basePrice: number;
  notes: string[];
  image: string;
}

export const ROAST_LEVEL_OPTIONS = [
  { value: 'all', label: 'All roast levels' },
  { value: 'light', label: 'Light roast' },
  { value: 'medium', label: 'Medium roast' },
  { value: 'dark', label: 'Dark roast' },
];

export const GRIND_OPTIONS = [
  { value: 'Whole bean', label: 'Whole bean' },
  { value: 'Pour over', label: 'Pour over (medium-fine)' },
  { value: 'Espresso', label: 'Espresso (fine)' },
  { value: 'French press', label: 'French press (coarse)' },
];

export const BAG_SIZES = [
  { value: '250g', label: '250g', multiplier: 1 },
  { value: '500g', label: '500g', multiplier: 1.85 },
  { value: '1kg', label: '1kg', multiplier: 3.4 },
];

export const ROAST_PRODUCTS: RoastProduct[] = [
  {
    id: 'ethiopia-worka',
    name: 'Ethiopia Worka Sakaro',
    origin: 'Gedeb, Ethiopia',
    level: 'light',
    altitude: '2,100m',
    process: 'Washed',
    basePrice: 19.0,
    notes: ['Bergamot', 'White Peach', 'Jasmine'],
    image: '/images/roast-beans.jpg',
  },
  {
    id: 'colombia-huila',
    name: 'Colombia El Mirador',
    origin: 'Huila, Colombia',
    level: 'medium',
    altitude: '1,850m',
    process: 'Honey',
    basePrice: 18.0,
    notes: ['Brown Sugar', 'Mandarin', 'Cocoa'],
    image: '/images/roast-beans.jpg',
  },
  {
    id: 'kenya-nyeri',
    name: 'Kenya Kamwangi AA',
    origin: 'Nyeri, Kenya',
    level: 'light',
    altitude: '1,900m',
    process: 'Double Washed',
    basePrice: 21.0,
    notes: ['Blackcurrant', 'Grapefruit', 'Hibiscus'],
    image: '/images/roast-beans.jpg',
  },
  {
    id: 'house-obsidian',
    name: 'House No. 1 Obsidian',
    origin: 'Brazil & Guatemala',
    level: 'dark',
    altitude: '1,450m',
    process: 'Natural',
    basePrice: 16.5,
    notes: ['Dark Chocolate', 'Toasted Almond', 'Molasses'],
    image: '/images/roast-beans.jpg',
  },
];
