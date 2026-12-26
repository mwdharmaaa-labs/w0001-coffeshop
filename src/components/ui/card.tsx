import type { HTMLAttributes, ReactNode } from 'react';

type CardTone = 'light' | 'muted' | 'dark';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  tone?: CardTone;
  interactive?: boolean;
  children: ReactNode;
}

const TONE_CLASSES: Record<CardTone, string> = {
  light: 'border border-black/8 bg-white text-[#111111]',
  muted: 'border border-black/7 bg-[#f5f5f5] text-[#111111]',
  dark: 'border border-white/10 bg-[#111111] text-white',
};

export function Card({
  tone = 'light',
  interactive = false,
  className = '',
  children,
  ...props
}: CardProps) {
  const hoverClass = interactive
    ? 'transition duration-150 ease-out hover:border-black/18 hover:shadow-sm'
    : '';
  return (
    <div className={`rounded-2xl ${TONE_CLASSES[tone]} ${hoverClass} ${className}`} {...props}>
      {children}
    </div>
  );
}
