import type { DocType, DocumentLabels } from '@/types/document';
import type { TemplateConfig } from '@/types/template';

export const BASE_LABELS: DocumentLabels = {
  documentTitle: 'Invoice',
  number: 'Invoice no.',
  issueDate: 'Issue date',
  dueDate: 'Due date',
  billTo: 'Bill to',
  description: 'Description',
  hsn: 'HSN/SAC',
  sku: 'SKU',
  qty: 'Qty',
  rate: 'Rate',
  discount: 'Discount',
  tax: 'Tax',
  amount: 'Amount',
  subtotal: 'Subtotal',
  discountTotal: 'Discount',
  taxable: 'Taxable value',
  cgst: 'CGST',
  sgst: 'SGST',
  igst: 'IGST',
  total: 'Total',
  amountDue: 'Amount due',
  amountPaid: 'Amount paid',
  balanceDue: 'Balance due',
  notes: 'Notes',
  terms: 'Terms',
  payment: 'Payment details',
  upi: 'UPI ID',
  bank: 'Bank details',
  signature: 'Authorised signatory',
  validity: 'Valid until',
  project: 'Project',
  period: 'Billing period',
  advance: 'Advance received',
  words: 'Amount in words',
};

/** Labels for a template and document type. Quotes always default to "Quotation". */
export function resolveLabels(template: TemplateConfig, type: DocType): DocumentLabels {
  const title = type === 'quote' ? 'Quotation' : (template.defaultLabels.documentTitle ?? 'Invoice');
  return { ...BASE_LABELS, ...template.defaultLabels, documentTitle: title };
}

export const DEFAULT_QUOTE_LABELS: Partial<DocumentLabels> = {
  dueDate: 'Valid until',
  amountDue: 'Estimated total',
  total: 'Quote total',
  terms: 'Scope and terms',
  signature: 'Accepted by',
};

/** Keep a person's custom label when switching templates. */
export function mergeLabelsOnTemplateSwitch(
  current: DocumentLabels,
  oldDefault: DocumentLabels,
  newDefault: DocumentLabels,
): DocumentLabels {
  const next = { ...newDefault };
  for (const key of Object.keys(newDefault) as (keyof DocumentLabels)[]) {
    if (current[key] !== oldDefault[key] && current[key]?.trim()) {
      next[key] = current[key];
    }
  }
  return next;
}

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
] as const;

export const GST_RATES = [0, 5, 12, 18, 28] as const;

export const ACCENT_SWATCHES = [
  '#1D3557',
  '#14532D',
  '#0F766E',
  '#C2410C',
  '#B91C1C',
  '#7A1F2B',
  '#6B1F2A',
  '#5B21B6',
  '#1E40AF',
  '#0B3B60',
  '#111827',
  '#7C4A03',
] as const;

export function sameState(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}
