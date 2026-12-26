'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRightLeft,
  BellRing,
  CircleCheck,
  Copy,
  Download,
  ExternalLink,
  FilePlus2,
  FileText,
  Loader2,
  Mail,
  Search,
  Trash2,
} from 'lucide-react';
import type { DocStatus, InvoiceDoc } from '@/types/document';
import { formatDate, formatDateShort, todayIso } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { summarizeDocuments, withEffectiveStatus } from '@/lib/document';
import { computeTotals } from '@/lib/totals';
import { cn } from '@/lib/cn';
import { useApp } from '@/features/app/AppProvider';
import { AppShell } from '@/components/app/AppShell';
import { downloadInvoicePdf } from '@/features/pdf/clientDownload';
import { EmailDialog } from '@/features/email/EmailDialog';
import { getTemplate } from '@/features/templates/registry';

const STATUS_LABELS: Record<DocStatus, string> = {
  draft: 'Draft',
  sent: 'Sent',
  paid: 'Paid',
  overdue: 'Overdue',
};

function StatusBadge({ status }: { status: DocStatus }) {
  return <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>;
}

export function DocumentsScreen() {
  const router = useRouter();
  const {
    ready,
    documents,
    createDocument,
    duplicateDocument,
    convertQuote,
    markDocumentPaid,
    deleteDocument,
    restoreDocument,
    emailConfigured,
    toast,
  } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DocStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [emailTarget, setEmailTarget] = useState<{ doc: InvoiceDoc; reminder: boolean } | null>(null);

  const today = todayIso();
  const effectiveDocs = useMemo(
    () => documents.map((doc) => withEffectiveStatus(doc, today)),
    [documents, today],
  );
  const summary = useMemo(() => summarizeDocuments(documents, new Date()), [documents]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return effectiveDocs.filter((doc) => {
      if (statusFilter !== 'all' && doc.status !== statusFilter) return false;
      if (!needle) return true;
      const template = getTemplate(doc.templateId);
      return [doc.number, doc.client.name, doc.client.email, doc.labels.documentTitle, template.name]
        .join(' ')
        .toLowerCase()
        .includes(needle);
    });
  }, [effectiveDocs, query, statusFilter]);

  const newDocument = (type: 'invoice' | 'quote') => {
    const doc = createDocument(type);
    router.push(`/editor/${doc.id}`);
  };

  const handleDuplicate = (doc: InvoiceDoc) => {
    const copy = duplicateDocument(doc.id);
    if (!copy) return;
    toast(`Created ${copy.number}.`, {
      tone: 'success',
      actionLabel: 'Open',
      onAction: () => router.push(`/editor/${copy.id}`),
    });
  };

  const handleConvert = (doc: InvoiceDoc) => {
    const invoice = convertQuote(doc.id);
    if (!invoice) return;
    toast(`Converted to invoice ${invoice.number}.`, {
      tone: 'success',
      actionLabel: 'Open',
      onAction: () => router.push(`/editor/${invoice.id}`),
    });
  };

  const handlePaid = (doc: InvoiceDoc) => {
    const next = markDocumentPaid(doc.id);
    if (next) toast(`${doc.number} marked paid.`, { tone: 'success' });
  };

  const handleDelete = (doc: InvoiceDoc) => {
    const removed = deleteDocument(doc.id);
    if (!removed) return;
    toast(`${doc.number} deleted.`, {
      actionLabel: 'Undo',
      onAction: () => restoreDocument(removed),
    });
  };

  const handleDownload = async (doc: InvoiceDoc) => {
    if (busyId) return;
    setBusyId(doc.id);
    const result = await downloadInvoicePdf(doc);
    setBusyId(null);
    if (result.ok) toast('PDF downloaded.', { tone: 'success' });
    else toast(result.error ?? 'The PDF could not be downloaded. Try again.', { tone: 'error' });
  };

  const actionsFor = (doc: InvoiceDoc, compact: boolean) => {
    const iconSize = 16;
    const btnClass = compact ? 'icon-btn h-11 w-11' : 'icon-btn h-10 w-10';
    return (
      <div className={cn('flex items-center', compact ? 'flex-wrap gap-1' : 'justify-end gap-0.5')}>
        <Link href={`/editor/${doc.id}`} className={btnClass} aria-label={`Open ${doc.number}`} title="Open">
          <ExternalLink size={iconSize} strokeWidth={1.5} aria-hidden />
        </Link>
        <button type="button" className={btnClass} onClick={() => handleDuplicate(doc)} aria-label={`Duplicate ${doc.number}`} title="Duplicate">
          <Copy size={iconSize} strokeWidth={1.5} aria-hidden />
        </button>
        <button
          type="button"
          className={btnClass}
          onClick={() => void handleDownload(doc)}
          disabled={busyId === doc.id}
          aria-label={`Download PDF for ${doc.number}`}
          title="Download PDF"
        >
          {busyId === doc.id ? (
            <Loader2 size={iconSize} strokeWidth={1.5} className="if-spin" aria-hidden />
          ) : (
            <Download size={iconSize} strokeWidth={1.5} aria-hidden />
          )}
        </button>
        {emailConfigured ? (
          <button
            type="button"
            className={btnClass}
            onClick={() => setEmailTarget({ doc, reminder: false })}
            aria-label={`Email ${doc.number}`}
            title="Email now"
          >
            <Mail size={iconSize} strokeWidth={1.5} aria-hidden />
          </button>
        ) : null}
        {doc.type === 'invoice' && doc.status !== 'paid' ? (
          <button
            type="button"
            className={btnClass}
            onClick={() => handlePaid(doc)}
            aria-label={`Mark ${doc.number} paid`}
            title="Mark paid"
          >
            <CircleCheck size={iconSize} strokeWidth={1.5} aria-hidden />
          </button>
        ) : null}
        {doc.type === 'invoice' && doc.status === 'overdue' && emailConfigured ? (
          <button
            type="button"
            className={btnClass}
            onClick={() => setEmailTarget({ doc, reminder: true })}
            aria-label={`Send payment reminder for ${doc.number}`}
            title="Send reminder"
          >
            <BellRing size={iconSize} strokeWidth={1.5} aria-hidden />
          </button>
        ) : null}
        {doc.type === 'quote' ? (
          <button
            type="button"
            className={btnClass}
            onClick={() => handleConvert(doc)}
            aria-label={`Convert ${doc.number} to invoice`}
            title="Convert to invoice"
          >
            <ArrowRightLeft size={iconSize} strokeWidth={1.5} aria-hidden />
          </button>
        ) : null}
        <button
          type="button"
          className={cn(btnClass, 'hover:text-overdue')}
          onClick={() => handleDelete(doc)}
          aria-label={`Delete ${doc.number}`}
          title="Delete"
        >
          <Trash2 size={iconSize} strokeWidth={1.5} aria-hidden />
        </button>
      </div>
    );
  };

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-[1320px] flex-1 px-3 py-5 sm:px-6 sm:py-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-tight tracking-[-0.02em]">Documents</h1>
            <p className="mt-1 text-sm text-ink-muted">Invoices and quotes saved on this device.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-secondary" onClick={() => newDocument('quote')}>
              New quote
            </button>
            <button type="button" className="btn-primary" onClick={() => newDocument('invoice')}>
              <FilePlus2 size={16} strokeWidth={1.5} aria-hidden />
              New invoice
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-px overflow-hidden rounded-panel border border-hairline bg-hairline sm:grid-cols-3">
          <div className="bg-panel px-4 py-3.5">
            <p className="text-xs text-ink-muted">Outstanding</p>
            <p className="mt-1 text-[clamp(1.25rem,2.4vw,1.6rem)] font-bold tabular-nums leading-tight">
              {formatMoney(summary.outstandingPaise)}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {summary.outstandingCount} {summary.outstandingCount === 1 ? 'invoice' : 'invoices'} awaiting payment
            </p>
          </div>
          <div className="bg-panel px-4 py-3.5">
            <p className="text-xs text-ink-muted">Paid this month</p>
            <p className="mt-1 text-[clamp(1.25rem,2.4vw,1.6rem)] font-bold tabular-nums leading-tight text-paid">
              {formatMoney(summary.paidThisMonthPaise)}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {summary.paidThisMonthCount} {summary.paidThisMonthCount === 1 ? 'invoice' : 'invoices'} paid
            </p>
          </div>
          <div className="bg-panel px-4 py-3.5">
            <p className="text-xs text-ink-muted">All documents</p>
            <p className="mt-1 text-[clamp(1.25rem,2.4vw,1.6rem)] font-bold tabular-nums leading-tight">
              {summary.totalCount}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">Invoices and quotes</p>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search size={16} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" aria-hidden />
            <label className="sr-only" htmlFor="doc-search">
              Search documents
            </label>
            <input
              id="doc-search"
              type="search"
              className="input pl-9"
              placeholder="Search by number, client or template"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="sm:w-[190px]">
            <label className="sr-only" htmlFor="status-filter">
              Filter by status
            </label>
            <select
              id="status-filter"
              className="input"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as 'all' | DocStatus)}
            >
              <option value="all">All statuses</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
            </select>
          </div>
        </div>

        {!ready ? (
          <div className="mt-8 flex items-center justify-center py-16 text-sm text-ink-muted">
            <Loader2 size={18} strokeWidth={1.5} className="if-spin mr-2" aria-hidden />
            Loading documents…
          </div>
        ) : documents.length === 0 ? (
          <div className="mt-6 border border-hairline bg-panel p-6 text-center shadow-paper sm:p-10">
            <div className="mx-auto mb-4 inline-flex h-12 w-12 items-center justify-center rounded-panel border border-hairline bg-panel-muted text-ultramarine">
              <FileText size={22} strokeWidth={1.5} aria-hidden />
            </div>
            <h2 className="text-lg font-bold">No invoices yet. Create your first one.</h2>
            <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-muted">
              Start on a blank paper with your saved business details. Add a client, type the work, and send it.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button type="button" className="btn-primary" onClick={() => newDocument('invoice')}>
                <FilePlus2 size={16} strokeWidth={1.5} aria-hidden />
                New invoice
              </button>
              <button type="button" className="btn-secondary" onClick={() => newDocument('quote')}>
                New quote
              </button>
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-6 border border-hairline bg-panel p-6 text-center sm:p-8">
            <h2 className="text-base font-bold">No documents match your search.</h2>
            <p className="mt-1 text-sm text-ink-muted">Try a different word, or clear the filters.</p>
            <button
              type="button"
              className="btn-secondary btn-sm mt-4"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="mt-4 hidden overflow-hidden rounded-panel border border-hairline bg-panel md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-hairline bg-panel-muted text-xs text-ink-muted">
                      <th scope="col" className="px-4 py-2.5 font-medium">Document</th>
                      <th scope="col" className="px-3 py-2.5 font-medium">Client</th>
                      <th scope="col" className="px-3 py-2.5 font-medium">Issued</th>
                      <th scope="col" className="px-3 py-2.5 font-medium">Due</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Amount</th>
                      <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((doc) => {
                      const template = getTemplate(doc.templateId);
                      const due = doc.dueDate;
                      return (
                        <tr key={doc.id} className="border-b border-hairline last:border-b-0 hover:bg-panel-muted">
                          <td className="px-4 py-3 align-middle">
                            <Link href={`/editor/${doc.id}`} className="font-semibold text-ink hover:text-ultramarine">
                              {doc.number}
                            </Link>
                            <p className="mt-0.5 text-xs text-ink-muted">
                              {doc.labels.documentTitle} · {template.name}
                            </p>
                          </td>
                          <td className="max-w-[220px] px-3 py-3 align-middle">
                            <p className="truncate font-medium">{doc.client.name || 'No client yet'}</p>
                            {doc.client.email ? <p className="truncate text-xs text-ink-muted">{doc.client.email}</p> : null}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 align-middle text-ink-muted">
                            {formatDate(doc.issueDate, doc.dateFormat)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 align-middle text-ink-muted">
                            {formatDate(due, doc.dateFormat)}
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-right align-middle font-semibold tabular-nums">
                            {(() => {
                              const totals = computeTotals(doc);
                              return formatMoney(doc.status === 'paid' ? totals.totalPaise : totals.balancePaise, doc.currency);
                            })()}
                          </td>
                          <td className="px-3 py-3 align-middle">
                            <StatusBadge status={doc.status} />
                          </td>
                          <td className="px-3 py-3 align-middle">{actionsFor(doc, false)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 grid gap-3 md:hidden">
              {filtered.map((doc) => (
                <article key={doc.id} className="rounded-panel border border-hairline bg-panel p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/editor/${doc.id}`} className="text-base font-bold text-ink hover:text-ultramarine">
                        {doc.number}
                      </Link>
                      <p className="mt-0.5 truncate text-sm text-ink-muted">{doc.client.name || 'No client yet'}</p>
                    </div>
                    <StatusBadge status={doc.status} />
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-x-2 gap-y-2 text-xs">
                    <div>
                      <dt className="text-ink-muted">Amount</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums text-ink">
                        {(() => {
                          const totals = computeTotals(doc);
                          return formatMoney(doc.status === 'paid' ? totals.totalPaise : totals.balancePaise, doc.currency);
                        })()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">Issued</dt>
                      <dd className="mt-0.5 font-medium">{formatDate(doc.issueDate, doc.dateFormat)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted">{doc.type === 'quote' ? 'Valid until' : 'Due'}</dt>
                      <dd className="mt-0.5 font-medium">{formatDateShort(doc.dueDate, today)}</dd>
                    </div>
                  </dl>
                  <div className="mt-3 border-t border-hairline pt-3">{actionsFor(doc, true)}</div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>

      {emailTarget ? (
        <EmailDialog
          open={Boolean(emailTarget)}
          onClose={() => setEmailTarget(null)}
          doc={emailTarget.doc}
          reminder={emailTarget.reminder}
        />
      ) : null}
    </AppShell>
  );
}
