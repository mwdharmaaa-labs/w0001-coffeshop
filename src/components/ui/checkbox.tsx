import { Check } from 'lucide-react';
import { useId } from 'react';

export interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
  testId?: string;
}

export function Checkbox({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  testId,
}: CheckboxProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={`group flex items-start gap-3 select-none ${
        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
      }`}
    >
      <span className="relative mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          id={id}
          data-testid={testId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition duration-150 ease-out peer-focus-visible:ring-2 peer-focus-visible:ring-black/25 peer-focus-visible:ring-offset-1 ${
            checked
              ? 'border-[#111111] bg-[#111111] text-white'
              : 'border-black/20 bg-white text-transparent group-hover:border-black/40'
          }`}
        >
          <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
        </span>
      </span>
      <span className="flex flex-col">
        <span
          className={`text-sm font-medium leading-5 ${
            checked ? 'text-[#111111]' : 'text-[#262626]'
          }`}
        >
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 text-xs leading-4 text-[#737373]">{description}</span>
        ) : null}
      </span>
    </label>
  );
}
