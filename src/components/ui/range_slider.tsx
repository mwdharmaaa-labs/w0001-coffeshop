import { useId } from 'react';

export interface RangeSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  testId?: string;
}

export function RangeSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  testId,
}: RangeSliderProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-xs font-medium text-[#525252]">
          {label}
        </label>
        <span className="inline-flex min-w-14 items-center justify-center rounded-lg border border-black/6 bg-[#f4f4f5] px-2 py-0.5 font-mono text-[11px] font-medium text-[#111111]">
          {value}
          {unit}
        </span>
      </div>
      <input
        id={id}
        data-testid={testId}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="lens-range w-full cursor-pointer focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
      />
    </div>
  );
}
