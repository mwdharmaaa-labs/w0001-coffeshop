import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

const PILLARS = [
  {
    step: '01',
    title: 'Direct farm trade',
    body: 'We pay above-market farmgate prices to twelve smallholder partners across Ethiopia, Colombia, Kenya, and Guatemala.',
  },
  {
    step: '02',
    title: 'Precision roasting',
    body: 'Every lot is profiled in small 12kg batches and cupped blind the following morning before entering the bar hopper.',
  },
  {
    step: '03',
    title: 'Low-waste packaging',
    body: 'All bags are mono-material recyclable pouches sealed without metal valves, and spent grounds return to local gardens.',
  },
];

export function AboutPage() {
  return (
    <div data-page="about" className="space-y-8">
      <section className="rounded-3xl border border-black/8 bg-white p-7 sm:p-10">
        <Badge variant="verified">Our craft</Badge>
        <h1 className="mt-4 max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-[#111111] sm:text-5xl">
          Built around calm spaces and transparent sourcing.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#525252]">
          Kroma Coffee started as a single pour-over counter dedicated to honoring origin flavor
          without syrup clutter or rushed service. Every drink on the menu traces back to a named
          harvest lot.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {PILLARS.map((pillar) => (
          <Card key={pillar.step} className="p-6">
            <p className="font-mono text-xs font-medium text-[#737373]">{pillar.step}</p>
            <h2 className="mt-2 text-lg font-semibold text-[#111111]">{pillar.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[#525252]">{pillar.body}</p>
          </Card>
        ))}
      </div>

      <Card tone="muted" className="grid grid-cols-2 divide-x divide-black/7 p-6 text-center md:grid-cols-4">
        <div className="px-3 py-2">
          <p className="text-2xl font-semibold text-[#111111]">100%</p>
          <p className="mt-1 text-xs text-[#737373]">Traceable lots</p>
        </div>
        <div className="px-3 py-2">
          <p className="text-2xl font-semibold text-[#111111]">12</p>
          <p className="mt-1 text-xs text-[#737373]">Partner farms</p>
        </div>
        <div className="px-3 py-2">
          <p className="text-2xl font-semibold text-[#111111]">3</p>
          <p className="mt-1 text-xs text-[#737373]">City cafes</p>
        </div>
        <div className="px-3 py-2">
          <p className="text-2xl font-semibold text-[#111111]">2021</p>
          <p className="mt-1 text-xs text-[#737373]">Founded</p>
        </div>
      </Card>
    </div>
  );
}
