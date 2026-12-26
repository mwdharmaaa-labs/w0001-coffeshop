import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

type BadgeVariant = 'pill' | 'chip' | 'dark' | 'verified';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  pill: 'rounded-full border border-black/6 bg-[#f4f4f5] px-2.5 py-1 text-[#18181b]',
  chip: 'rounded-lg border border-black/6 bg-[#f5f5f5] px-2.5 py-1 text-[#3f3f46]',
  dark: 'rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-white',
  verified: 'rounded-full border border-black/6 bg-[#f4f4f5] px-2.5 py-1 text-[#18181b]',
};

export function Badge({ variant = 'pill', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold leading-none tracking-[0.01em] ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {variant === 'verified' ? (
        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#18181b] text-white">
          <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
        </span>
      ) : null}
      {children}
    </span>
  );
}
