'use client';

import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { useApp } from './AppProvider';
import { cn } from '@/lib/cn';

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;
  return (
    <div
      className="no-print pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4 sm:bottom-6"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.tone === 'error' ? 'alert' : 'status'}
          className={cn(
            'pointer-events-auto flex min-h-11 w-full max-w-md items-center gap-2.5 rounded-panel border bg-panel px-3.5 py-2.5 text-sm text-ink shadow-toast',
            toast.tone === 'error' ? 'border-overdue/50' : 'border-hairline',
          )}
        >
          {toast.tone === 'success' ? (
            <CircleCheck size={17} strokeWidth={1.5} className="shrink-0 text-paid" aria-hidden />
          ) : null}
          {toast.tone === 'error' ? (
            <CircleAlert size={17} strokeWidth={1.5} className="shrink-0 text-overdue" aria-hidden />
          ) : null}
          <span className="min-w-0 flex-1 break-words leading-snug">{toast.message}</span>
          {toast.actionLabel && toast.onAction ? (
            <button
              type="button"
              className="min-h-9 shrink-0 rounded-control px-2.5 text-sm font-semibold text-ultramarine hover:bg-ultramarine-soft"
              onClick={() => {
                toast.onAction?.();
                dismissToast(toast.id);
              }}
            >
              {toast.actionLabel}
            </button>
          ) : null}
          <button
            type="button"
            aria-label="Dismiss message"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-panel-muted hover:text-ink"
            onClick={() => dismissToast(toast.id)}
          >
            <X size={15} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
