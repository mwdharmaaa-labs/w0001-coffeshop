import { ChevronDown } from 'lucide-react';
import { useId } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectNativeProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  className?: string;
  testId?: string;
  ariaLabel?: string;
}

export function SelectNative({
  label,
  value,
  onChange,
  options,
  className = '',
  testId,
  ariaLabel,
}: SelectNativeProps) {
  const id = useId();
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-[#525252]">
          {label}
        </label>
      ) : null}
      <div className="relative w-full">
        <select
          id={id}
          data-testid={testId}
          aria-label={ariaLabel ?? label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-black/10 bg-white pl-3.5 pr-10 text-sm font-medium text-[#111111] transition duration-150 ease-out hover:border-black/25 focus-visible:border-[#111111] focus-visible:ring-2 focus-visible:ring-black/20"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-[#737373]">
          <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}
