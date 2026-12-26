export interface NavItem {
  id: string;
  label: string;
  to: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'menu', label: 'Menu', to: '/menu' },
  { id: 'roasts', label: 'Roasts', to: '/roasts' },
  { id: 'locations', label: 'Locations', to: '/locations' },
  { id: 'about', label: 'About', to: '/about' },
];
