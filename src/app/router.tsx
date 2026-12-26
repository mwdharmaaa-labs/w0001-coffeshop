import { BrowserRouter, Route, Routes } from 'react-router';
import { AppShell } from '@/app/app_shell';
import { AboutPage } from '@/features/about/about_page';
import { HomePage } from '@/features/home/home_page';
import { LocationsPage } from '@/features/locations/locations_page';
import { MenuPage } from '@/features/menu/menu_page';
import { RoastsPage } from '@/features/roasts/roasts_page';

export function AppRouter() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/roasts" element={<RoastsPage />} />
          <Route path="/locations" element={<LocationsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
