'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { CircleAlert, RotateCcw } from 'lucide-react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('InvoiceFlow screen error', error.digest ?? error.name);
  }, [error]);

  return (
    <div className="desk-canvas flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[520px] border border-hairline bg-panel p-6 shadow-paper sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-hairline pb-3">
          <span className="section-label">InvoiceFlow</span>
          <span className="text-xs text-ink-muted">Something went wrong</span>
        </div>
        <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-panel border border-hairline bg-overdue-soft text-overdue">
          <CircleAlert size={21} strokeWidth={1.5} aria-hidden />
        </div>
        <h1 className="text-[clamp(1.7rem,4vw,2.3rem)] font-bold leading-tight tracking-[-0.02em]">
          This screen could not open.
        </h1>
        <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
          Your saved documents are still on this device. Try the screen again, or go back to your documents.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="btn-primary" onClick={() => reset()}>
            <RotateCcw size={16} strokeWidth={1.5} aria-hidden />
            Try again
          </button>
          <Link href="/documents" className="btn-secondary">
            Go to documents
          </Link>
        </div>
      </div>
    </div>
  );
}
