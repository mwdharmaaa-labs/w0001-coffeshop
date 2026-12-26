import { Clock, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { useCart } from '@/features/cart/cart_context';
import { ReservationCard } from '@/features/locations/components/reservation_card';

const CAFES = [
  {
    id: 'downtown',
    name: 'Downtown Roastery',
    address: '214 Mercer Street, Suite B',
    hours: 'Daily, 07:00 - 19:00',
    amenities: ['Pour-over bar', 'Quiet workspace', 'Bean pickup'],
  },
  {
    id: 'harbor',
    name: 'Harbor Pavilion',
    address: '88 Pier Avenue',
    hours: 'Daily, 07:30 - 20:00',
    amenities: ['Outdoor terrace', 'Slow cold brew', 'Bakery'],
  },
  {
    id: 'atelier',
    name: 'North Atelier',
    address: '412 Linden Road',
    hours: 'Tue - Sun, 08:00 - 18:00',
    amenities: ['Cupping room', 'Espresso flights', 'Wi-Fi'],
  },
];

export function LocationsPage() {
  const { notify } = useCart();
  const [selectedCafe, setSelectedCafe] = useState(CAFES[0].id);

  return (
    <div data-page="locations" className="space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#737373]">
          Visit Us
        </p>
        <h1 className="mt-1 font-[var(--font-display)] text-3xl font-medium tracking-tight text-[#111111] sm:text-4xl">
          Cafes and tasting rooms
        </h1>
      </div>

      <div className="overflow-hidden rounded-3xl border border-black/8 bg-white">
        <div className="aspect-[21/9] bg-[#f5f5f5]">
          <img
            src="/images/cafe-interior.jpg"
            alt="Minimalist Kroma Coffee interior with obsidian bar"
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {CAFES.map((cafe) => (
            <Card
              key={cafe.id}
              interactive
              onClick={() => setSelectedCafe(cafe.id)}
              className={`cursor-pointer p-6 ${
                selectedCafe === cafe.id ? 'border-[#111111] ring-1 ring-[#111111]' : ''
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-[#111111]">{cafe.name}</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#525252]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#737373]" aria-hidden="true" />
                    {cafe.address}
                  </p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full border border-black/7 bg-[#f5f5f5] px-3 py-1 text-xs text-[#525252]">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {cafe.hours}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {cafe.amenities.map((item) => (
                  <Badge key={item} variant="chip">
                    {item}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <ReservationCard
          cafes={CAFES}
          selectedCafe={selectedCafe}
          onSelectCafe={setSelectedCafe}
          onBooked={() => notify('Table reservation confirmed')}
        />
      </div>
    </div>
  );
}
