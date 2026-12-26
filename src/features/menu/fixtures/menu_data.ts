export type MenuCategory = 'all' | 'espresso' | 'filter' | 'cold' | 'pastry';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'all'>;
  price: number;
  rating: number;
  description: string;
  image: string;
  isIced: boolean;
  dairyFree: boolean;
  caffeineFree: boolean;
  calories: number;
}

export const MENU_CATEGORIES = [
  { value: 'all', label: 'All items' },
  { value: 'espresso', label: 'Espresso bar' },
  { value: 'filter', label: 'Hand pour-over' },
  { value: 'cold', label: 'Cold coffee' },
  { value: 'pastry', label: 'Bakery' },
];

export const MENU_SORT_OPTIONS = [
  { value: 'popular', label: 'Sort by rating' },
  { value: 'price-asc', label: 'Price: Low to high' },
  { value: 'price-desc', label: 'Price: High to low' },
  { value: 'name', label: 'Name (A-Z)' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'obsidian-flat-white',
    name: 'Obsidian Flat White',
    category: 'espresso',
    price: 5.5,
    rating: 4.9,
    description: 'Double ristretto pulled from House No. 1 with silky microfoam milk.',
    image: '/images/menu-espresso.jpg',
    isIced: false,
    dairyFree: false,
    caffeineFree: false,
    calories: 120,
  },
  {
    id: 'iced-oat-latte',
    name: 'Iced Oat Latte',
    category: 'cold',
    price: 6.25,
    rating: 4.9,
    description: 'Velvety espresso layered over chilled barista oat milk and clear ice.',
    image: '/images/menu-espresso.jpg',
    isIced: true,
    dairyFree: true,
    caffeineFree: false,
    calories: 140,
  },
  {
    id: 'v60-ethiopia',
    name: 'V60 Ethiopia Worka',
    category: 'filter',
    price: 6.0,
    rating: 5.0,
    description: 'Floral bergamot, white peach, and clean jasmine tea finish brewed to order.',
    image: '/images/hero-pourover.jpg',
    isIced: false,
    dairyFree: true,
    caffeineFree: false,
    calories: 5,
  },
  {
    id: 'kyoto-cold-brew',
    name: 'Kyoto Slow Cold Brew',
    category: 'cold',
    price: 5.75,
    rating: 4.8,
    description: 'Eighteen-hour slow drip extraction with dark cocoa and toasted hazelnut notes.',
    image: '/images/menu-espresso.jpg',
    isIced: true,
    dairyFree: true,
    caffeineFree: false,
    calories: 10,
  },
  {
    id: 'cortado-single',
    name: 'Single-Origin Cortado',
    category: 'espresso',
    price: 4.75,
    rating: 4.8,
    description: 'Equal parts rich espresso and warm textured milk served in fluted glass.',
    image: '/images/menu-espresso.jpg',
    isIced: false,
    dairyFree: false,
    caffeineFree: false,
    calories: 80,
  },
  {
    id: 'decaf-americano',
    name: 'Swiss Water Decaf Americano',
    category: 'espresso',
    price: 4.5,
    rating: 4.7,
    description: 'Chemical-free decaf Colombia lot with caramel sweetness and clean body.',
    image: '/images/hero-pourover.jpg',
    isIced: false,
    dairyFree: true,
    caffeineFree: true,
    calories: 10,
  },
  {
    id: 'iced-decaf-tonic',
    name: 'Iced Decaf Espresso Tonic',
    category: 'cold',
    price: 6.5,
    rating: 4.8,
    description: 'Chilled botanical tonic topped with Swiss Water espresso and orange peel.',
    image: '/images/menu-espresso.jpg',
    isIced: true,
    dairyFree: true,
    caffeineFree: true,
    calories: 95,
  },
  {
    id: 'chemex-kenya',
    name: 'Chemex Kenya Nyeri',
    category: 'filter',
    price: 7.25,
    rating: 4.9,
    description: 'Crisp blackcurrant acidity with silky grapefruit clarity for two cups.',
    image: '/images/hero-pourover.jpg',
    isIced: false,
    dairyFree: true,
    caffeineFree: false,
    calories: 8,
  },
  {
    id: 'black-sesame-croissant', name: 'Black Sesame Croissant', category: 'pastry',
    price: 4.95, rating: 4.9,
    description: 'Twice-baked flaky laminated pastry filled with roasted black sesame cream.',
    image: '/images/roast-beans.jpg', isIced: false, dairyFree: false, caffeineFree: true, calories: 320,
  },
];
