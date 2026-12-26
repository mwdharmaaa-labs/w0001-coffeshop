import { CheckCircle2, X } from 'lucide-react';

export interface ToastBannerProps {
  message: string | null;
  onDismiss: () => void;
}

export function ToastBanner({ message, onDismiss }: ToastBannerProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="toast-banner"
      className="fixed top-20 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/15 bg-[#111111] px-4 py-2.5 text-sm font-medium text-white shadow-xl"
    >
      <CheckCircle2 className="h-4 w-4 shrink-0 text-white" aria-hidden="true" />
      <span>{message}</span>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={onDismiss}
        className="ml-1 cursor-pointer rounded-md p-0.5 text-white/60 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
