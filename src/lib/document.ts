import type {
  AppSettings,
  Client,
  DocType,
  DocumentColumns,
  DocumentLabels,
  HistoryEntry,
  InvoiceDoc,
  LineItem,
  Party,
} from '@/types/document';
import type { TemplateConfig } from '@/types/template';
import { addDays, formatHistoryTime, isPastDue, monthRange, toIsoDate, todayIso } from './dates';
import { createId } from './ids';
import { BASE_LABELS, mergeLabelsOnTemplateSwitch, resolveLabels } from './labels';
import { nextDocumentNumber, numberPrefix } from './numbering';
import { computeTotals } from './totals';
import { getTemplate, templateSupportsType } from '@/features/templates/registry';

export const EMPTY_PARTY: Party = {
  name: '',
  contact: '',
  email: '',
  phone: '',
  address: '',
  gstin: '',
  state: '',
};

export const EMPTY_COLUMNS: DocumentColumns = {
  hsn: false,
  sku: false,
  discount: false,
  tax: false,
  amount: true,
};

export function createLineItem(overrides: Partial<LineItem> = {}): LineItem {
  return {
    id: createId('item'),
    description: '',
    hsn: '',
    sku: '',
    unit: '',
    quantity: 1,
    ratePaise: 0,
    discountPercent: 0,
    taxPercent: 0,
    ...overrides,
  };
}

export function createHistoryEntry(text: string, at: string): HistoryEntry {
  return { id: createId('hist'), at, text };
}

export function appendHistory(doc: InvoiceDoc, text: string, at: string): InvoiceDoc {
  return { ...doc, history: [...doc.history, createHistoryEntry(text, at)].slice(-80) };
}

export function partyFromClient(client: Client): Party {
  return {
    name: client.name,
    contact: client.contact,
    email: client.email,
    phone: client.phone,
    address: client.address,
    gstin: client.gstin,
    state: client.state,
  };
}

export interface CreateDocumentInput {
  template: TemplateConfig;
  type: DocType;
  number: string;
  settings: AppSettings;
  nowIso: string;
  issueDate?: string;
  dueDate?: string;
  client?: Party & { id?: string | null };
}

/** New blank paper. Defaults come from the settings profile and the selected template. */
export function createDraftDocument(input: CreateDocumentInput): InvoiceDoc {
  const today = todayIso(new Date(input.nowIso));
  const issueDate = input.issueDate ?? today;
  const dueDate = input.dueDate ?? addDays(issueDate, 15);
  const { template, type, settings } = input;
  const client = input.client ?? EMPTY_PARTY;
  return {
    id: createId('doc'),
    type,
    number: input.number,
    status: 'draft',
    templateId: template.id,
    issueDate,
    dueDate,
    currency: settings.defaultCurrency,
    pageSize: 'A4',
    dateFormat: settings.defaultDateFormat,
    accent: template.defaultAccent,
    fontPair: template.fonts,
    logoSize: 1,
    logoAlign: 'left',
    business: { ...settings.business },
    client: {
      name: client.name,
      contact: client.contact,
      email: client.email,
      phone: client.phone,
      address: client.address,
      gstin: client.gstin,
      state: client.state,
    },
    clientId: input.client?.id ?? null,
    placeOfSupply: client.state || settings.business.state,
    projectName: '',
    billingPeriod: '',
    items: [createLineItem()],
    notes: '',
    terms: '',
    footerText: 'Thank you for your business.',
    labels: resolveLabels(template, type),
    columns: { ...template.defaultColumns },
    signatureDataUrl: null,
    signatureName: settings.business.name,
    advancePercent: template.variant === 'proforma' ? 30 : 0,
    history: [createHistoryEntry('Created', input.nowIso)],
    createdAt: input.nowIso,
    updatedAt: input.nowIso,
    paidAt: null,
  };
}

/**
 * Switch templates without touching any entered data. Accent, font pair, columns and
 * uncustomised labels come from the new template. Custom labels are kept.
 */
export function applyTemplateSwitch(doc: InvoiceDoc, templateId: string, nowIso: string): InvoiceDoc {
  const oldTemplate = getTemplate(doc.templateId);
  const newTemplate = getTemplate(templateId);
  if (oldTemplate.id === newTemplate.id) return doc;
  const labels = mergeLabelsOnTemplateSwitch(
    doc.labels,
    resolveLabels(oldTemplate, doc.type),
    resolveLabels(newTemplate, doc.type),
  );
  return {
    ...doc,
    templateId: newTemplate.id,
    accent: newTemplate.defaultAccent,
    fontPair: newTemplate.fonts,
    columns: { ...newTemplate.defaultColumns },
    labels,
    advancePercent: newTemplate.variant === 'proforma' ? 30 : 0,
    updatedAt: nowIso,
  };
}

export function regenerateItemIds(items: LineItem[]): LineItem[] {
  return items.map((item) => ({ ...item, id: createId('item') }));
}

/**
 * Change a document between invoice and quote. Custom labels survive, and an
auto-generated number moves to the new series (INV- / QT-).
 */
export function changeDocumentType(
  doc: InvoiceDoc,
  type: DocType,
  documents: Pick<InvoiceDoc, 'type' | 'number'>[],
  nowIso: string,
): InvoiceDoc {
  if (doc.type === type) return doc;
  const template = getTemplate(doc.templateId);
  const oldDefault = resolveLabels(template, doc.type);
  const newDefault = resolveLabels(template, type);
  const prefix = `${numberPrefix(doc.type)}-`;
  const suffix = doc.number.startsWith(prefix) ? doc.number.slice(prefix.length) : '';
  const isAutoNumber = /^\d+$/.test(suffix);
  const status: InvoiceDoc['status'] =
    type === 'quote' && (doc.status === 'paid' || doc.status === 'overdue') ? 'sent' : doc.status;
  return {
    ...doc,
    type,
    status,
    number: isAutoNumber ? nextDocumentNumber(documents, type) : doc.number,
    labels: mergeLabelsOnTemplateSwitch(doc.labels, oldDefault, newDefault),
    paidAt: type === 'quote' ? null : doc.paidAt,
    advancePercent: template.variant === 'proforma' ? doc.advancePercent : 0,
    updatedAt: nowIso,
  };
}

/** Convert a quote to a fresh draft invoice. The quote is not changed. */
export function convertQuoteToInvoice(
  quote: InvoiceDoc,
  documents: Pick<InvoiceDoc, 'type' | 'number'>[],
  today: string,
  nowIso: string,
): InvoiceDoc {
  let template = getTemplate(quote.templateId);
  let base: InvoiceDoc = {
    ...quote,
    type: 'invoice',
    status: 'draft',
    issueDate: today,
    dueDate: addDays(today, 15),
    paidAt: null,
    items: regenerateItemIds(quote.items),
    history: [],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  if (!templateSupportsType(template, 'invoice')) {
    base = applyTemplateSwitch(base, 'classic', nowIso);
    template = getTemplate('classic');
  } else {
    base = {
      ...base,
      labels: mergeLabelsOnTemplateSwitch(
        base.labels,
        resolveLabels(template, 'quote'),
        resolveLabels(template, 'invoice'),
      ),
      advancePercent: template.variant === 'proforma' ? 30 : 0,
    };
  }
  const converted: InvoiceDoc = {
    ...base,
    id: createId('doc'),
    number: nextDocumentNumber(documents, 'invoice'),
    history: [createHistoryEntry(`Converted from ${quote.number}`, nowIso)],
  };
  return converted;
}

export function duplicateDocument(
  doc: InvoiceDoc,
  documents: Pick<InvoiceDoc, 'type' | 'number'>[],
  today: string,
  nowIso: string,
): InvoiceDoc {
  return {
    ...doc,
    id: createId('doc'),
    number: nextDocumentNumber(documents, doc.type),
    status: 'draft',
    issueDate: today,
    dueDate: addDays(today, 15),
    paidAt: null,
    items: regenerateItemIds(doc.items),
    history: [createHistoryEntry(`Duplicated from ${doc.number}`, nowIso)],
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Overdue is derived from the due date for unpaid invoices. Paid and draft invoices
 * keep their status. If a due date moves back into the future, overdue returns to sent.
 */
export function withEffectiveStatus(doc: InvoiceDoc, today: string): InvoiceDoc {
  if (doc.type === 'quote') {
    return doc.status === 'overdue' ? { ...doc, status: 'sent' } : doc;
  }
  if (doc.status === 'paid' || doc.status === 'draft') return doc;
  const overdue = isPastDue(doc.dueDate, today);
  if (overdue && doc.status === 'sent') return { ...doc, status: 'overdue' };
  if (!overdue && doc.status === 'overdue') return { ...doc, status: 'sent' };
  return doc;
}

export function reconcileStatuses(documents: InvoiceDoc[], today: string): InvoiceDoc[] {
  return documents.map((doc) => withEffectiveStatus(doc, today));
}

export function markPaid(doc: InvoiceDoc, nowIso: string): InvoiceDoc {
  const next: InvoiceDoc = { ...doc, status: 'paid', paidAt: nowIso, updatedAt: nowIso };
  return appendHistory(next, `Marked paid on ${formatHistoryTime(nowIso)}`, nowIso);
}

export function markEmailed(
  doc: InvoiceDoc,
  to: string,
  nowIso: string,
  options: { reminder?: boolean } = {},
): InvoiceDoc {
  const today = toIsoDate(new Date(nowIso));
  let next: InvoiceDoc = {
    ...doc,
    status: doc.status === 'paid' ? 'paid' : doc.type === 'invoice' && isPastDue(doc.dueDate, today) ? 'overdue' : 'sent',
    updatedAt: nowIso,
  };
  const verb = options.reminder ? 'Payment reminder emailed to' : 'Emailed to';
  next = appendHistory(next, `${verb} ${to} on ${formatHistoryTime(nowIso)}`, nowIso);
  return next;
}

/** Status shown in lists and filters. Also used by the PDF "PAID" stamp. */
export function isOverdue(doc: Pick<InvoiceDoc, 'type' | 'status' | 'dueDate'>, today: string): boolean {
  return doc.type === 'invoice' && doc.status !== 'paid' && doc.status !== 'draft' && isPastDue(doc.dueDate, today);
}

export interface DocumentSummary {
  outstandingPaise: number;
  paidThisMonthPaise: number;
  outstandingCount: number;
  paidThisMonthCount: number;
  totalCount: number;
}

export function summarizeDocuments(documents: InvoiceDoc[], now: Date): DocumentSummary {
  const today = todayIso(now);
  const { from, to } = monthRange(now);
  let outstandingPaise = 0;
  let paidThisMonthPaise = 0;
  let outstandingCount = 0;
  let paidThisMonthCount = 0;
  for (const raw of documents) {
    if (raw.type !== 'invoice') continue;
    const doc = withEffectiveStatus(raw, today);
    if (doc.status === 'sent' || doc.status === 'overdue') {
      outstandingPaise += computeTotals(doc).balancePaise;
      outstandingCount += 1;
    }
    if (doc.status === 'paid' && doc.paidAt) {
      const paidDate = toIsoDate(new Date(doc.paidAt));
      if (paidDate >= from && paidDate <= to) {
        paidThisMonthPaise += computeTotals(doc).totalPaise;
        paidThisMonthCount += 1;
      }
    }
  }
  return {
    outstandingPaise,
    paidThisMonthPaise,
    outstandingCount,
    paidThisMonthCount,
    totalCount: documents.length,
  };
}

export function labelDefaultsFor(template: TemplateConfig, type: DocType): DocumentLabels {
  return resolveLabels(template, type);
}

export { BASE_LABELS };
