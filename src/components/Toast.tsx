import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { Lang, ToastMessage } from '../types/academic';

interface ToastProps {
  toast: ToastMessage | null;
  lang: Lang;
  onDismiss: () => void;
}

export function Toast({ toast, lang, onDismiss }: ToastProps) {
  if (!toast) return null;

  const positionClass = lang === 'ar' ? 'left-5' : 'right-5';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print fixed bottom-5 ${positionClass} z-50 flex max-w-md items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg transition-all duration-200 ${
        toast.isError
          ? 'bg-rose-600 text-white'
          : 'bg-slate-900 text-white'
      }`}
    >
      {toast.isError ? (
        <AlertCircle className="h-5 w-5 shrink-0 text-rose-100" />
      ) : (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
      )}
      <span className="leading-snug">{toast.text}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss"
        className="ms-2 rounded p-0.5 text-white/70 hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
