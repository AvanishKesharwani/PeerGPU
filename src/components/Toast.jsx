import { CheckCircle2, Info, X } from 'lucide-react';

/**
 * Lightweight, formal toast notification displayed in the bottom-right corner.
 * Gives instant confirmation when topping up UPI, launching jobs, recovering
 * from checkpoints, or downloading weights.
 */
export default function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  const isInfo = toast.tone === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-fade-in-up fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-lg border border-[#CBD5E1] bg-white px-4 py-3 shadow-lg"
    >
      {isInfo ? (
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0F766E]" />
      )}
      <div className="flex-1 text-xs">
        <p className="font-semibold text-[#0F172A]">{toast.title}</p>
        {toast.detail && (
          <p className="mt-0.5 text-[11px] leading-snug text-[#64748B]">{toast.detail}</p>
        )}
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded p-0.5 text-[#94A3B8] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

