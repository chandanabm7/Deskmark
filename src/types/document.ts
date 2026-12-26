export const CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AED'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const PAGE_SIZES = ['A4', 'Letter'] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export const DATE_FORMATS = ['dd MMM yyyy', 'dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd'] as const;
export type DateFormat = (typeof DATE_FORMATS)[number];

export const DOC_TYPES = ['invoice', 'quote'] as const;
export type DocType = (typeof DOC_TYPES)[number];

export const DOC_STATUSES = ['draft', 'sent', 'paid', 'overdue'] as const;
export type DocStatus = (typeof DOC_STATUSES)[number];

export const FONT_PAIRS = ['modern', 'editorial', 'formal', 'ledger', 'mono', 'geometric'] as const;
export type FontPairId = (typeof FONT_PAIRS)[number];

export const LOGO_ALIGNS = ['left', 'center', 'right'] as const;
export type LogoAlign = (typeof LOGO_ALIGNS)[number];

export const COLUMN_KEYS = ['hsn', 'sku', 'discount', 'tax', 'amount'] as const;
export type ColumnKey = (typeof COLUMN_KEYS)[number];
export type DocumentColumns = Record<ColumnKey, boolean>;

export const LABEL_KEYS = [
  'documentTitle',
  'number',
  'issueDate',
  'dueDate',
  'billTo',
  'description',
  'hsn',
  'sku',
  'qty',
  'rate',
  'discount',
  'tax',
  'amount',
  'subtotal',
  'discountTotal',
  'taxable',
  'cgst',
  'sgst',
  'igst',
  'total',
  'amountDue',
  'amountPaid',
  'balanceDue',
  'notes',
  'terms',
  'payment',
  'upi',
  'bank',
  'signature',
  'validity',
  'project',
  'period',
  'advance',
  'words',
] as const;
export type LabelKey = (typeof LABEL_KEYS)[number];
export type DocumentLabels = Record<LabelKey, string>;

export const THEMES = ['light', 'dark', 'system'] as const;
export type Theme = (typeof THEMES)[number];

export interface LineItem {
  id: string;
  description: string;
  hsn: string;
  sku: string;
  unit: string;
  quantity: number;
  ratePaise: number;
  discountPercent: number;
  taxPercent: number;
}

export interface BusinessProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  state: string;
  upiId: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  ifsc: string;
  logoDataUrl: string | null;
  /** Optional uploaded UPI/merchant QR image (PhonePe, GPay, Paytm, etc.). */
  upiQrDataUrl?: string | null;
}

export interface Party {
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
  state: string;
}

export interface Client extends Party {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface HistoryEntry {
  id: string;
  at: string;
  text: string;
}

export interface InvoiceDoc {
  id: string;
  type: DocType;
  number: string;
  status: DocStatus;
  templateId: string;
  issueDate: string;
  dueDate: string;
  currency: Currency;
  pageSize: PageSize;
  dateFormat: DateFormat;
  accent: string;
  fontPair: FontPairId;
  logoSize: number;
  logoAlign: LogoAlign;
  business: BusinessProfile;
  client: Party;
  clientId: string | null;
  placeOfSupply: string;
  projectName: string;
  billingPeriod: string;
  items: LineItem[];
  notes: string;
  terms: string;
  footerText: string;
  labels: DocumentLabels;
  columns: DocumentColumns;
  signatureDataUrl: string | null;
  signatureName: string;
  advancePercent: number;
  history: HistoryEntry[];
  createdAt: string;
  updatedAt: string;
  paidAt: string | null;
}

export interface AppSettings {
  business: BusinessProfile;
  theme: Theme;
  defaultCurrency: Currency;
  defaultDateFormat: DateFormat;
}

export interface PersistedState {
  documents: InvoiceDoc[];
  clients: Client[];
  settings: AppSettings;
}
