import { CheckCircle2, Info, Trash2, X } from 'lucide-react';
import type { ToastState } from '../types';

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  const isDelete = toast.tipe === 'hapus';
  const isInfo = toast.tipe === 'info';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-sheet-in"
    >
      <div className="bg-slate-900 text-white rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3">
        {isDelete ? (
          <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
        ) : isInfo ? (
          <Info className="w-4 h-4 text-amber-300 shrink-0" />
        ) : (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        )}

        <span className="text-sm font-medium flex-1 leading-snug">{toast.pesan}</span>

        {toast.onUndo && (
          <button
            type="button"
            onClick={() => {
              toast.onUndo?.();
              onDismiss();
            }}
            className="text-xs font-bold text-amber-300 hover:text-amber-200 px-2.5 py-1.5 rounded-lg bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {toast.undoLabel || 'Batalkan'}
          </button>
        )}

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup pesan"
          className="text-slate-400 hover:text-white p-1 rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
