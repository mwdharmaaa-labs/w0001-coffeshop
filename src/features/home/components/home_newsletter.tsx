import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export interface HomeNewsletterProps {
  onSubscribed: () => void;
}

export function HomeNewsletter({ onSubscribed }: HomeNewsletterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!email.includes('@') || email.trim().length < 5) {
      setError('Please enter a valid email address.');
      return;
    }
    setError(null);
    setSubscribed(true);
    setEmail('');
    onSubscribed();
  };

  return (
    <Card tone="dark" className="grid grid-cols-1 items-center gap-6 p-7 sm:p-10 lg:grid-cols-2">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/60">
          Weekly Drop
        </p>
        <h2 className="mt-2 font-[var(--font-display)] text-2xl font-medium text-white sm:text-3xl">
          Get 10% off your first bag with code KROMA10.
        </h2>
        <p className="mt-2 text-sm text-white/70">
          Receive harvest release notes every Friday morning before micro-lots sell out.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          data-testid="newsletter-email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="h-11 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus-visible:border-white"
        />
        <Button type="submit" variant="contrast" size="lg">
          {subscribed ? 'Subscribed' : 'Join list'}
        </Button>
      </form>
      {error ? <p className="text-xs text-white/80 lg:col-span-2">{error}</p> : null}
    </Card>
  );
}
