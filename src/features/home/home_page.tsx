import { ArrowRight, Plus, Star } from 'lucide-react';
import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCart } from '@/features/cart/cart_context';
import { formatMoney } from '@/features/cart/cart_math';
import { HomeNewsletter } from '@/features/home/components/home_newsletter';
import { MENU_ITEMS } from '@/features/menu/fixtures/menu_data';

export function HomePage() {
  const { addItem, notify } = useCart();
  const featured = MENU_ITEMS.slice(0, 3);

  return (
    <div data-page="home" className="space-y-12">
      <section className="grid grid-cols-1 overflow-hidden rounded-3xl border border-black/8 bg-white lg:grid-cols-2">
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="verified">Small-batch roastery</Badge>
            <Badge variant="chip">Roasted daily</Badge>
          </div>
          <h1 className="mt-5 font-[var(--font-display)] text-4xl font-medium tracking-tight text-[#111111] sm:text-5xl">
            Quiet precision in every single cup.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#525252]">
            Single-origin beans roasted to order, pulled through calibrated espresso bars, and
            served in calm architectural cafes.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/menu"
              data-testid="home-order-cta"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#111111] px-5 text-sm font-semibold text-white transition hover:bg-[#262626] active:scale-[0.98]"
            >
              Order menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/roasts"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-black/10 bg-white px-5 text-sm font-semibold text-[#111111] transition hover:bg-[#f5f5f5]"
            >
              Shop whole beans
            </Link>
          </div>

          <div className="mt-9 grid grid-cols-3 gap-4 border-t border-black/7 pt-6">
            <div>
              <p className="text-xl font-semibold text-[#111111]">12</p>
              <p className="mt-0.5 text-[11px] text-[#737373]">Active origins</p>
            </div>
            <div className="border-x border-black/7 px-4">
              <p className="text-xl font-semibold text-[#111111]">24h</p>
              <p className="mt-0.5 text-[11px] text-[#737373]">Roast to ship</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-xl font-semibold text-[#111111]">
                <Star className="h-4 w-4 fill-[#111111] text-[#111111]" aria-hidden="true" />
                4.9
              </p>
              <p className="mt-0.5 text-[11px] text-[#737373]">Guest rating</p>
            </div>
          </div>
        </div>

        <div className="aspect-[16/10] bg-[#f5f5f5] lg:aspect-auto">
          <img
            src="/images/hero-pourover.jpg"
            alt="Ceramic pour-over coffee carafe and matte black gooseneck kettle"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#737373]">
              House Favorites
            </p>
            <h2 className="mt-1 font-[var(--font-display)] text-2xl font-medium tracking-tight text-[#111111] sm:text-3xl">
              Signature pours today
            </h2>
          </div>
          <Link to="/menu" className="text-sm font-semibold text-[#111111] hover:text-[#525252]">
            Full menu
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {featured.map((item) => (
            <Card key={item.id} interactive className="overflow-hidden">
              <div className="aspect-[4/3] overflow-hidden border-b border-black/6 bg-[#f5f5f5]">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
              </div>
              <div className="p-5">
                <Badge variant="chip">{item.category}</Badge>
                <h3 className="mt-3 text-lg font-semibold text-[#111111]">{item.name}</h3>
                <p className="mt-1 text-xs leading-5 text-[#525252]">{item.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-black/7 pt-4">
                  <span className="font-mono text-sm font-semibold text-[#111111]">
                    {formatMoney(item.price)}
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      addItem({
                        id: item.id,
                        name: item.name,
                        category: item.category,
                        unitPrice: item.price,
                        image: item.image,
                      })
                    }
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add to cart
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <HomeNewsletter onSubscribed={() => notify('Subscribed to roast drops')} />
    </div>
  );
}
