import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="desk-canvas flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[520px] border border-hairline bg-panel p-6 shadow-paper sm:p-8">
        <div className="mb-6 flex items-center justify-between border-b border-hairline pb-3">
          <span className="section-label">InvoiceFlow</span>
          <span className="text-xs tabular-nums text-ink-muted">Page 404 of 404</span>
        </div>
        <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-panel border border-hairline bg-panel-muted text-ultramarine">
          <FileText size={21} strokeWidth={1.5} aria-hidden />
        </div>
        <h1 className="text-[clamp(1.7rem,4vw,2.3rem)] font-bold leading-tight tracking-[-0.02em]">
          This page is not on the desk.
        </h1>
        <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
          The link may be old, or the document was removed. Open your documents to pick up where you left off.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          <Link href="/documents" className="btn-primary">
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            Go to documents
          </Link>
          <Link href="/" className="btn-secondary">
            Open the editor
          </Link>
        </div>
      </div>
    </div>
  );
}
