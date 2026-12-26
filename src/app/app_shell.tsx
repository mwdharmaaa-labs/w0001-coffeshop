import type { ReactNode } from 'react';
import { Footer } from '@/app/footer';
import { Navbar } from '@/app/navbar';
import { CartDrawer } from '@/features/cart/cart_drawer';

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafafa] text-[#111111]">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
}
