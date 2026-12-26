'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FilePlus2,
  Loader2,
  Mail,
  MessageCircle,
  PanelLeft,
  PanelRight,
  Printer,
  Redo2,
  Settings as SettingsIcon,
  Undo2,
  X,
} from 'lucide-react';
import type { DocType, InvoiceDoc } from '@/types/document';
import { PAGE_DIMENSIONS, paginateDocument } from '@/lib/pagination';
import { loadActiveDocumentId } from '@/lib/storage';
import { appendHistory, applyTemplateSwitch, changeDocumentType, markPaid } from '@/lib/document';
import { buildInvoiceShareText, buildWhatsAppUrl } from '@/lib/share';
import { cn } from '@/lib/cn';
import { useApp } from '@/features/app/AppProvider';
import { AppShell } from '@/components/app/AppShell';
import { InvoiceDocument } from '@/features/templates/InvoiceDocument';
import { getTemplate, templateSupportsType } from '@/features/templates/registry';
import { downloadInvoicePdf } from '@/features/pdf/clientDownload';
import { EmailDialog } from '@/features/email/EmailDialog';
import { TemplatePanel } from './TemplatePanel';
import { InspectorPanel, type InspectorTab } from './InspectorPanel';
import { useDocumentHistory } from './useDocumentHistory';

export interface EditorScreenProps {
  docId?: string;
  createType?: DocType;
}

function EditorLoading() {
  return (
    <AppShell fullHeight mainClassName="min-h-0 flex-1">
      <div className="flex flex-1 items-center justify-center p-8 text-sm text-ink-muted">
        <Loader2 size={18} strokeWidth={1.5} className="if-spin mr-2" aria-hidden />
        Opening your desk…
      </div>
    </AppShell>
  );
}

function DrawerSheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label={title}>
      <button type="button" aria-label="Close panel" className="dialog-backdrop absolute inset-0" onClick={onClose} tabIndex={-1} />
      <div className="absolute inset-x-0 bottom-0 flex max-h-[86dvh] flex-col overflow-hidden rounded-t-sheet border border-hairline bg-panel text-ink shadow-dialog md:inset-y-14 md:inset-x-auto md:right-0 md:top-14 md:max-h-none md:w-[360px] md:rounded-none md:border-l">
        <div className="flex shrink-0 items-center justify-between border-b border-hairline px-4 py-2.5">
          <h2 className="text-sm font-bold">{title}</h2>
          <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}>
            <X size={18} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </div>
    </div>
  );
}

function EmptyEditor() {
  const { createDocument } = useApp();
  const router = useRouter();
  const create = (type: DocType) => {
    const doc = createDocument(type);
    router.push(`/editor/${doc.id}`);
  };
  return (
    <AppShell fullHeight>
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-10">
        <div className="w-full max-w-[560px] border border-hairline bg-panel p-6 shadow-paper sm:p-8">
          <p className="section-label mb-4">Your desk is clear</p>
          <h1 className="text-[clamp(1.7rem,4vw,2.3rem)] font-bold leading-tight tracking-[-0.02em]">
            Make your first invoice on the paper.
          </h1>
          <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-ink-muted">
            Start a new invoice or quote. Type directly on the paper, pick a template when you like, and download the PDF
            when it is ready.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn-primary" onClick={() => create('invoice')}>
              <FilePlus2 size={16} strokeWidth={1.5} aria-hidden />
              New invoice
            </button>
            <button type="button" className="btn-secondary" onClick={() => create('quote')}>
              New quote
            </button>
            <Link href="/settings" className="btn-ghost">
              <SettingsIcon size={16} strokeWidth={1.5} aria-hidden />
              Business settings
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function EditorWorkspace({ initialDoc }: { initialDoc: InvoiceDoc }) {
  const router = useRouter();
  const {
    documents,
    clients,
    settings,
    updateDocument,
    duplicateDocument,
    convertQuote,
    emailConfigured,
    saveClientRecord,
    toast,
  } = useApp();

  const persist = useCallback(
    (next: InvoiceDoc) => {
      updateDocument(next, { touch: false });
    },
    [updateDocument],
  );

  const { doc, applyChange, undo, redo, canUndo, canRedo } = useDocumentHistory(initialDoc, persist);

  const [showTemplates, setShowTemplates] = useState(true);
  const [showCustomize, setShowCustomize] = useState(true);
  const [drawer, setDrawer] = useState<'templates' | 'inspector' | null>(null);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('customize');
  const [zoomMode, setZoomMode] = useState<'fit-width' | 'fit-page' | '100'>('fit-width');
  const [canvasSize, setCanvasSize] = useState({ width: 900, height: 700 });
  const [downloading, setDownloading] = useState(false);
  const [emailOpen, setEmailOpen] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const template = getTemplate(doc.templateId);
  const pagination = useMemo(() => paginateDocument(doc, template), [doc, template]);
  const dims = PAGE_DIMENSIONS[doc.pageSize];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const update = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width > 0 && height > 0) setCanvasSize({ width, height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === 'z') {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (key === 'y') {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [undo, redo]);

  const horizontalPad = canvasSize.width < 640 ? 16 : 48;
  const fitWidth = Math.max(0.1, (canvasSize.width - horizontalPad) / dims.width);
  const fitPage = Math.max(0.1, Math.min(fitWidth, (canvasSize.height - 36) / dims.height));
  const scale = zoomMode === '100' ? 1 : zoomMode === 'fit-page' ? fitPage : fitWidth;
  const scaledWidth = dims.width * scale;
  const scaledHeight = (pagination.pageCount * dims.height + (pagination.pageCount - 1) * 28) * scale;

  const selectTemplate = (templateId: string) => {
    const nextTemplate = getTemplate(templateId);
    applyChange((current) => {
      const now = new Date().toISOString();
      let next = applyTemplateSwitch(current, templateId, now);
      if (!templateSupportsType(nextTemplate, next.type)) {
        const type: DocType = nextTemplate.supports.invoice ? 'invoice' : 'quote';
        next = changeDocumentType(next, type, documents, now);
        next = applyTemplateSwitch(next, templateId, now);
      }
      return appendHistory(next, `Template changed to ${nextTemplate.name}`, now);
    });
    setDrawer(null);
  };

  const switchType = (type: DocType) => {
    if (type === doc.type) return;
    applyChange((current) => {
      const now = new Date().toISOString();
      const next = changeDocumentType(current, type, documents, now);
      return appendHistory(next, `Switched to ${type === 'invoice' ? 'invoice' : 'quote'}`, now);
    });
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    const result = await downloadInvoicePdf(doc);
    setDownloading(false);
    if (result.ok) toast('PDF downloaded.', { tone: 'success' });
    else toast(result.error ?? 'The PDF could not be downloaded. Try again.', { tone: 'error' });
  };

  const handleDuplicate = () => {
    const copy = duplicateDocument(doc.id);
    if (!copy) return;
    toast(`Created ${copy.number}.`, { tone: 'success' });
    router.push(`/editor/${copy.id}`);
  };

  const handleConvert = () => {
    const invoice = convertQuote(doc.id);
    if (!invoice) return;
    toast(`Converted to invoice ${invoice.number}.`, { tone: 'success' });
    router.push(`/editor/${invoice.id}`);
  };

  const handleCopySummary = async () => {
    const text = buildInvoiceShareText(doc);
    try {
      await navigator.clipboard.writeText(text);
      toast('Invoice summary copied to clipboard.', { tone: 'success' });
    } catch {
      toast('Could not copy automatically. Select the text on the paper.', { tone: 'error' });
    }
  };

  const handleWhatsApp = () => {
    const url = buildWhatsAppUrl(doc);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handlePrint = () => {
    window.print();
  };

  const togglePaid = () => {
    if (doc.type !== 'invoice') return;
    applyChange((current) => {
      const now = new Date().toISOString();
      if (current.status === 'paid') {
        return appendHistory({ ...current, status: 'sent', paidAt: null }, 'Marked unpaid', now);
      }
      return markPaid(current, now);
    });
    toast(doc.status === 'paid' ? 'Paid stamp removed.' : `${doc.number} marked paid.`, { tone: 'success' });
  };

  const onCanvasFocus = (event: React.FocusEvent<HTMLDivElement>) => {
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;
    const target = event.target as HTMLElement;
    if (target.matches('input, textarea') && zoomMode !== '100') {
      setZoomMode('100');
      window.setTimeout(() => {
        target.scrollIntoView({ block: 'center', inline: 'nearest' });
      }, 80);
    }
  };

  const downloadButton = (compact: boolean) => (
    <button
      type="button"
      className={cn(compact ? 'btn-secondary btn-sm min-h-11 px-2.5 text-xs' : 'btn-secondary btn-sm', compact && 'flex-1')}
      onClick={() => void handleDownload()}
      disabled={downloading}
    >
      {downloading ? (
        <Loader2 size={15} strokeWidth={1.5} className="if-spin" aria-hidden />
      ) : (
        <Download size={15} strokeWidth={1.5} aria-hidden />
      )}
      <span className={compact ? 'hidden min-[380px]:inline' : undefined}>Download PDF</span>
      {compact ? <span className="min-[380px]:hidden">Download</span> : null}
    </button>
  );

  const emailButton = (compact: boolean) => (
    <button
      type="button"
      className={cn(compact ? 'btn-primary btn-sm min-h-11 px-2.5 text-xs' : 'btn-primary btn-sm', compact && 'flex-1')}
      onClick={() => setEmailOpen(true)}
    >
      <Mail size={15} strokeWidth={1.5} aria-hidden />
      <span>Email now</span>
    </button>
  );

  const headerActions = (
    <div className="hidden items-center gap-1.5 md:flex">
      {doc.type === 'invoice' ? (
        <button
          type="button"
          className={cn(
            'btn-sm min-h-9 rounded-control border px-2.5 text-xs font-medium inline-flex items-center gap-1.5 transition-colors duration-fast',
            doc.status === 'paid'
              ? 'border-paid bg-paid-soft text-paid hover:opacity-90'
              : 'border-hairline bg-panel text-ink-muted hover:border-ink hover:text-ink',
          )}
          onClick={togglePaid}
          title={doc.status === 'paid' ? 'Click to mark unpaid' : 'Mark invoice as paid'}
        >
          <CheckCircle2 size={14} strokeWidth={1.75} aria-hidden />
          {doc.status === 'paid' ? 'Paid' : 'Mark paid'}
        </button>
      ) : null}
      <button
        type="button"
        className="icon-btn h-9 w-9"
        onClick={() => void handleCopySummary()}
        aria-label="Copy invoice summary"
        title="Copy summary for WhatsApp / SMS"
      >
        <Copy size={15} strokeWidth={1.5} aria-hidden />
      </button>
      <button
        type="button"
        className="icon-btn h-9 w-9"
        onClick={handleWhatsApp}
        aria-label="Share on WhatsApp"
        title="Share on WhatsApp"
      >
        <MessageCircle size={15} strokeWidth={1.5} aria-hidden />
      </button>
      <button
        type="button"
        className="icon-btn h-9 w-9"
        onClick={handlePrint}
        aria-label="Print invoice"
        title="Print or save as PDF"
      >
        <Printer size={15} strokeWidth={1.5} aria-hidden />
      </button>
      {downloadButton(false)}
      {emailConfigured ? emailButton(false) : null}
    </div>
  );

  return (
    <AppShell fullHeight actions={headerActions} mainClassName="min-h-0 flex-1">
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="no-print flex shrink-0 flex-wrap items-center gap-1.5 border-b border-hairline bg-panel px-2.5 py-2 sm:gap-2 sm:px-4">
          <button
            type="button"
            className="btn-ghost btn-sm hidden min-h-9 px-2.5 text-xs xl:inline-flex"
            onClick={() => setShowTemplates((value) => !value)}
            aria-pressed={showTemplates}
            title="Show or hide templates"
          >
            <PanelLeft size={15} strokeWidth={1.5} aria-hidden />
            Templates
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm min-h-9 px-2.5 text-xs xl:hidden"
            onClick={() => setDrawer('templates')}
          >
            <PanelLeft size={15} strokeWidth={1.5} aria-hidden />
            Templates
          </button>

          <div className="inline-flex rounded-control border border-hairline bg-panel p-0.5" role="group" aria-label="Document type">
            {(['invoice', 'quote'] as DocType[]).map((type) => (
              <button
                key={type}
                type="button"
                aria-pressed={doc.type === type}
                className={cn(
                  'min-h-9 rounded-[6px] px-2.5 text-xs font-medium capitalize transition-colors duration-fast',
                  doc.type === type ? 'bg-ink text-panel' : 'text-ink-muted hover:text-ink',
                )}
                onClick={() => switchType(type)}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              className="icon-btn h-9 w-9"
              onClick={undo}
              disabled={!canUndo}
              aria-label="Undo"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 size={16} strokeWidth={1.5} aria-hidden />
            </button>
            <button
              type="button"
              className="icon-btn h-9 w-9"
              onClick={redo}
              disabled={!canRedo}
              aria-label="Redo"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 size={16} strokeWidth={1.5} aria-hidden />
            </button>
          </div>

          <div className="inline-flex items-center rounded-control border border-hairline bg-panel p-0.5" role="group" aria-label="Zoom">
            {(
              [
                ['fit-width', 'Fit width'],
                ['fit-page', 'Fit page'],
                ['100', '100%'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                aria-pressed={zoomMode === mode}
                className={cn(
                  'min-h-9 rounded-[6px] px-2 text-[11px] font-medium transition-colors duration-fast sm:px-2.5 sm:text-xs',
                  zoomMode === mode ? 'bg-panel-muted text-ink' : 'text-ink-muted hover:text-ink',
                )}
                onClick={() => setZoomMode(mode)}
              >
                {label}
              </button>
            ))}
          </div>

          <span className="hidden items-center gap-1 text-xs text-ink-muted min-[430px]:inline-flex" aria-live="polite">
            <span className="tabular-nums">{Math.round(scale * 100)}%</span>
            <span aria-hidden>·</span>
            <span>
              {pagination.pageCount} {pagination.pageCount === 1 ? 'page' : 'pages'}
            </span>
          </span>

          <span className="ml-auto hidden items-center gap-1.5 text-xs text-ink-muted lg:inline-flex">
            <Check size={13} strokeWidth={1.5} className="text-paid" aria-hidden />
            Saved on this device
          </span>

          <button
            type="button"
            className="btn-ghost btn-sm hidden min-h-9 px-2.5 text-xs xl:inline-flex"
            onClick={() => setShowCustomize((value) => !value)}
            aria-pressed={showCustomize}
            title="Show or hide customize panel"
          >
            <PanelRight size={15} strokeWidth={1.5} aria-hidden />
            Customize
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm min-h-9 px-2.5 text-xs xl:hidden"
            onClick={() => {
              setInspectorTab('customize');
              setDrawer('inspector');
            }}
          >
            <PanelRight size={15} strokeWidth={1.5} aria-hidden />
            Customize
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm min-h-9 px-2.5 text-xs xl:hidden"
            onClick={() => {
              setInspectorTab('details');
              setDrawer('inspector');
            }}
          >
            Details
          </button>
        </div>

        <div className="flex min-h-0 flex-1">
          {showTemplates ? (
            <aside className="hidden w-[260px] shrink-0 flex-col border-r border-hairline bg-panel xl:flex" aria-label="Templates">
              <TemplatePanel doc={doc} onSelect={selectTemplate} />
            </aside>
          ) : null}

          <section className="flex min-w-0 flex-1 flex-col" aria-label="Invoice paper">
            <div
              ref={canvasRef}
              className="editor-canvas desk-canvas min-h-0 flex-1 overflow-auto px-2 py-4 sm:px-6 sm:py-6"
              onFocusCapture={onCanvasFocus}
            >
              <div className="mx-auto" style={{ width: scaledWidth }}>
                <div className="paper-stage relative" style={{ width: scaledWidth, height: scaledHeight }}>
                  <div
                    className="absolute left-0 top-0 origin-top-left"
                    style={{ width: dims.width, height: dims.height * pagination.pageCount, transform: `scale(${scale})` }}
                  >
                    <InvoiceDocument doc={doc} editable onChange={applyChange} />
                  </div>
                </div>
                <p className="no-print py-3 text-center text-[11px] text-ink-muted">
                  Click any text on the paper to edit it. Changes save on this device.
                </p>
              </div>
            </div>
          </section>

          {showCustomize ? (
            <aside className="hidden w-[320px] shrink-0 flex-col border-l border-hairline bg-panel xl:flex" aria-label="Customize and details">
              <InspectorPanel
                doc={doc}
                applyChange={applyChange}
                clients={clients}
                settings={settings}
                tab={inspectorTab}
                onTabChange={setInspectorTab}
                onSaveClient={saveClientRecord}
                onToast={(message) => toast(message, { tone: 'success' })}
                onDuplicate={handleDuplicate}
                onConvert={handleConvert}
              />
            </aside>
          ) : null}
        </div>

        <div className="no-print safe-bottom sticky bottom-0 z-30 flex shrink-0 items-center gap-1.5 border-t border-hairline bg-panel px-2.5 pt-2 md:hidden">
          <button
            type="button"
            className="btn-secondary btn-sm min-h-11 flex-1 px-2 text-xs"
            onClick={() => setDrawer('templates')}
          >
            <PanelLeft size={15} strokeWidth={1.5} aria-hidden />
            Templates
          </button>
          <button
            type="button"
            className="btn-secondary btn-sm min-h-11 flex-1 px-2 text-xs"
            onClick={() => {
              setInspectorTab('customize');
              setDrawer('inspector');
            }}
          >
            <PanelRight size={15} strokeWidth={1.5} aria-hidden />
            Customize
          </button>
          {downloadButton(true)}
          {emailConfigured ? emailButton(true) : null}
        </div>
      </div>

      {drawer === 'templates' ? (
        <DrawerSheet title="Templates" onClose={() => setDrawer(null)}>
          <TemplatePanel doc={doc} onSelect={selectTemplate} />
        </DrawerSheet>
      ) : null}

      {drawer === 'inspector' ? (
        <DrawerSheet title={inspectorTab === 'customize' ? 'Customize' : 'Details'} onClose={() => setDrawer(null)}>
          <InspectorPanel
            doc={doc}
            applyChange={applyChange}
            clients={clients}
            settings={settings}
            tab={inspectorTab}
            onTabChange={setInspectorTab}
            onSaveClient={saveClientRecord}
            onToast={(message) => toast(message, { tone: 'success' })}
            onDuplicate={() => {
              setDrawer(null);
              handleDuplicate();
            }}
            onConvert={() => {
              setDrawer(null);
              handleConvert();
            }}
          />
        </DrawerSheet>
      ) : null}

      <EmailDialog open={emailOpen} onClose={() => setEmailOpen(false)} doc={doc} />
    </AppShell>
  );
}

export function EditorScreen({ docId, createType }: EditorScreenProps) {
  const router = useRouter();
  const { ready, documents, createDocument, setActiveDocument } = useApp();
  const [resolvedId, setResolvedId] = useState<string | null>(null);
  const creatingRef = useRef(false);

  useEffect(() => {
    if (!ready) return;
    if (docId === 'new') {
      if (creatingRef.current) return;
      creatingRef.current = true;
      const doc = createDocument(createType ?? 'invoice');
      router.replace(`/editor/${doc.id}`);
      return;
    }
    if (docId) {
      if (documents.some((item) => item.id === docId)) {
        setResolvedId(docId);
        setActiveDocument(docId);
      } else {
        setResolvedId(null);
      }
      return;
    }
    const active = loadActiveDocumentId();
    const chosen = active && documents.some((item) => item.id === active) ? active : documents[0]?.id ?? null;
    setResolvedId(chosen);
    if (chosen) setActiveDocument(chosen);
  }, [ready, docId, createType, documents, createDocument, setActiveDocument, router]);

  if (!ready) return <EditorLoading />;

  if (docId && docId !== 'new' && !documents.some((item) => item.id === docId)) {
    return (
      <AppShell fullHeight>
        <div className="flex flex-1 items-center justify-center overflow-y-auto px-4 py-10">
          <div className="w-full max-w-[520px] border border-hairline bg-panel p-6 shadow-paper sm:p-8">
            <p className="section-label mb-4">Document not found</p>
            <h1 className="text-[clamp(1.6rem,4vw,2.1rem)] font-bold leading-tight tracking-[-0.02em]">
              This document is not saved on this device.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-muted">
              It may have been deleted, or it was saved in another browser. Open your documents to pick another one.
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
      </AppShell>
    );
  }

  if (documents.length === 0 && !docId) return <EmptyEditor />;

  const doc = resolvedId ? documents.find((item) => item.id === resolvedId) ?? null : null;
  if (!doc) return <EditorLoading />;

  return <EditorWorkspace key={doc.id} initialDoc={doc} />;
}
