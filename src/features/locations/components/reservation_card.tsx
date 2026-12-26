import { CheckCircle2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RangeSlider } from '@/components/ui/range_slider';
import { SelectNative } from '@/components/ui/select_native';

const TIME_SLOTS = [
  { value: '09:00', label: '09:00 AM' },
  { value: '11:30', label: '11:30 AM' },
  { value: '14:00', label: '02:00 PM' },
  { value: '16:30', label: '04:30 PM' },
];

export interface ReservationCardProps {
  cafes: { id: string; name: string }[];
  selectedCafe: string;
  onSelectCafe: (id: string) => void;
  onBooked: (summary: string) => void;
}

export function ReservationCard({
  cafes,
  selectedCafe,
  onSelectCafe,
  onBooked,
}: ReservationCardProps) {
  const [guestName, setGuestName] = useState('');
  const [date, setDate] = useState('2026-12-28');
  const [time, setTime] = useState('11:30');
  const [guests, setGuests] = useState(2);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  const handleBook = (event: FormEvent) => {
    event.preventDefault();
    if (guestName.trim().length < 2) {
      setError('Please provide a guest name.');
      return;
    }
    setError(null);
    const cafeName = cafes.find((c) => c.id === selectedCafe)?.name ?? cafes[0].name;
    const summary = `${cafeName} on ${date} at ${time} for ${guests} guests`;
    setConfirmed(summary);
    window.localStorage.setItem('kroma_last_reservation', summary);
    onBooked(summary);
  };

  return (
    <Card className="p-6">
      <h2 className="font-[var(--font-display)] text-2xl font-medium text-[#111111]">
        Reserve a table
      </h2>
      {confirmed ? (
        <div
          data-testid="reservation-confirmed"
          className="mt-5 rounded-xl border border-black/8 bg-[#fafafa] p-4"
        >
          <div className="flex items-center gap-2 font-semibold text-[#111111]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Booking confirmed</span>
          </div>
          <p className="mt-2 text-xs leading-5 text-[#525252]">{confirmed}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => setConfirmed(null)}>
            New booking
          </Button>
        </div>
      ) : (
        <form onSubmit={handleBook} className="mt-4 space-y-4">
          <SelectNative
            label="Location"
            value={selectedCafe}
            onChange={onSelectCafe}
            options={cafes.map((c) => ({ value: c.id, label: c.name }))}
          />
          <div className="space-y-1.5">
            <label htmlFor="guest-name" className="text-xs font-medium text-[#525252]">
              Guest name
            </label>
            <input
              id="guest-name"
              data-testid="reserve-name-input"
              type="text"
              value={guestName}
              onChange={(event) => setGuestName(event.target.value)}
              placeholder="Samira Chen"
              className="h-10 w-full rounded-xl border border-black/10 bg-white px-3.5 text-sm text-[#111111]"
            />
            {error ? <p className="text-xs text-[#111111]">{error}</p> : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="reserve-date" className="text-xs font-medium text-[#525252]">
                Date
              </label>
              <input
                id="reserve-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="h-10 w-full rounded-xl border border-black/10 bg-white px-3 text-xs text-[#111111]"
              />
            </div>
            <SelectNative label="Time" value={time} onChange={setTime} options={TIME_SLOTS} />
          </div>
          <RangeSlider
            label="Party size"
            value={guests}
            min={1}
            max={8}
            step={1}
            unit=" guests"
            onChange={setGuests}
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            data-testid="reserve-submit-btn"
          >
            Confirm reservation
          </Button>
        </form>
      )}
    </Card>
  );
}
