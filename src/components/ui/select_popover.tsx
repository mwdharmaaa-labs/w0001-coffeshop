import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import type { SelectOption } from '@/components/ui/select_native';

export interface SelectPopoverProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
  testId?: string;
}

export function SelectPopover({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select option',
  className = '',
  testId,
}: SelectPopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const labelId = useId();
  const activeOption = options.find((item) => item.value === value);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative flex flex-col gap-1.5 ${className}`}>
      {label ? (
        <span id={labelId} className="text-xs font-medium text-[#525252]">
          {label}
        </span>
      ) : null}
      <button
        type="button"
        data-testid={testId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={label ? labelId : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-xl border bg-white px-3.5 text-sm font-medium text-[#111111] transition duration-150 ease-out focus-visible:ring-2 focus-visible:ring-black/20 ${
          open ? 'border-[#111111]' : 'border-black/10 hover:border-black/25'
        }`}
      >
        <span className="truncate">{activeOption?.label ?? placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#737373] transition duration-150 ${
            open ? 'rotate-180 text-[#111111]' : ''
          }`}
          strokeWidth={2}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <ul
          role="listbox"
          className="absolute top-full left-0 z-30 mt-1.5 w-full rounded-xl border border-black/8 bg-white p-1.5 shadow-lg shadow-black/5"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition duration-150 ${
                    isSelected
                      ? 'bg-[#f4f4f5] font-semibold text-[#111111]'
                      : 'text-[#525252] hover:bg-[#f5f5f5] hover:text-[#111111]'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {isSelected ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#18181b]" strokeWidth={2.5} aria-hidden="true" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
