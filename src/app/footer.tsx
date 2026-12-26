import { Link } from 'react-router';
import { NAV_ITEMS } from '@/app/nav_items';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-black/8 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div>
          <p className="font-[var(--font-display)] text-base font-medium tracking-tight text-[#111111]">
            Kroma Coffee
          </p>
          <p className="mt-1 text-xs text-[#737373]">
            Small-batch specialty roastery and cafe. Roasted fresh daily.
          </p>
          <p
            data-testid="site-watermark"
            className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.06em] text-[#525252]"
          >
            <span className="h-1 w-1 rounded-full bg-[#111111]/40" aria-hidden="true" />
            <span>mwdharmaaa</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              className="text-xs font-medium text-[#525252] transition hover:text-[#111111]"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
