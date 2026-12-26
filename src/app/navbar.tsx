import { Coffee, Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { NAV_ITEMS } from '@/app/nav_items';
import { useCart } from '@/features/cart/cart_context';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { itemCount, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-black/8 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          data-nav-target="brand"
          className="flex shrink-0 items-center gap-2.5 rounded-xl px-1.5 py-1 transition duration-150 focus-visible:ring-2 focus-visible:ring-black/20"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111111] text-white">
            <Coffee className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="font-[var(--font-display)] text-lg font-medium tracking-tight text-[#111111]">
            Kroma Coffee
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-black/7 bg-[#fafafa] p-1 md:flex"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.to === '/'}
              data-nav-target={item.id}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-sm font-medium transition duration-150 ease-out focus-visible:ring-2 focus-visible:ring-black/20 ${
                  isActive
                    ? 'bg-[#111111] text-white shadow-xs'
                    : 'text-[#525252] hover:bg-black/5 hover:text-[#111111]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-nav-target="cart"
            data-testid="open-cart-btn"
            aria-label={`Open cart with ${itemCount} items`}
            onClick={openCart}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111111] px-3.5 text-xs font-semibold text-white transition duration-150 hover:bg-[#262626] focus-visible:ring-2 focus-visible:ring-black/25 active:scale-[0.98]"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cart</span>
            <span
              data-testid="cart-badge-count"
              className="inline-flex min-w-5 items-center justify-center rounded-full bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]"
            >
              {itemCount}
            </span>
          </button>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-black/10 bg-white text-[#111111] transition hover:bg-[#f5f5f5] md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav aria-label="Mobile navigation" className="border-t border-black/7 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.id}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `flex min-h-11 items-center rounded-xl px-3.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#111111] text-white'
                      : 'text-[#525252] hover:bg-[#f5f5f5] hover:text-[#111111]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
