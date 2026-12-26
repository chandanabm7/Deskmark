import { z } from 'zod';
import {
  CURRENCIES,
  DATE_FORMATS,
  DOC_STATUSES,
  DOC_TYPES,
  FONT_PAIRS,
  LABEL_KEYS,
  LOGO_ALIGNS,
  PAGE_SIZES,
  THEMES,
  type AppSettings,
  type BusinessProfile,
  type Client,
  type DocumentLabels,
  type HistoryEntry,
  type InvoiceDoc,
  type LineItem,
  type Party,
} from './document';

const dataImage = z
  .string()
  .max(1_600_000, 'Image is too large. Use an image under 1 MB.')
  .regex(/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/, 'Image must be a PNG, JPG, WebP, GIF or SVG.');
const nullableImage = dataImage.nullable();

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a date in YYYY-MM-DD form.')
  .refine((value) => {
    const [y, m, d] = value.split('-').map(Number);
    if (!y || !m || !d) return false;
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
  }, 'That date does not exist.');

const isoDateTime = z.string().datetime({ offset: true });
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a six-digit hex colour such as #1D3557.');

const optionalEmail = z.union([z.literal(''), z.string().trim().email('Enter a valid email address.').max(254)]);
const optionalGstin = z.union([
  z.literal(''),
  z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Enter a 15-character GSTIN, for example 27ABCDE1234F1Z5.'),
]);

export const lineItemSchema: z.ZodType<LineItem> = z
  .object({
    id: z.string().min(1).max(64),
    description: z.string().max(400, 'Keep a line description under 400 characters.'),
    hsn: z.string().max(12),
    sku: z.string().max(24),
    unit: z.string().max(12),
    quantity: z.number().finite().min(0).max(1_000_000),
    ratePaise: z.number().int().min(0).max(100_000_000_000),
    discountPercent: z.number().finite().min(0).max(100),
    taxPercent: z.number().finite().min(0).max(100),
  })
  .strict();

export const partySchema: z.ZodType<Party> = z
  .object({
    name: z.string().max(120),
    contact: z.string().max(120),
    email: optionalEmail,
    phone: z.string().max(40),
    address: z.string().max(400),
    gstin: optionalGstin,
    state: z.string().max(80),
  })
  .strict();

export const businessProfileSchema: z.ZodType<BusinessProfile> = z
  .object({
    name: z.string().max(120),
    email: optionalEmail,
    phone: z.string().max(40),
    address: z.string().max(400),
    gstin: optionalGstin,
    state: z.string().max(80),
    upiId: z.string().max(120),
    bankName: z.string().max(120),
    accountName: z.string().max(120),
    accountNumber: z.string().max(40),
    ifsc: z.string().max(20),
    logoDataUrl: nullableImage,
    upiQrDataUrl: nullableImage.optional(),
  })
  .strict();

export const clientSchema: z.ZodType<Client> = z
  .object({
    id: z.string().min(1).max(64),
    name: z.string().max(120),
    contact: z.string().max(120),
    email: optionalEmail,
    phone: z.string().max(40),
    address: z.string().max(400),
    gstin: optionalGstin,
    state: z.string().max(80),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
  })
  .strict();

const labelShape = Object.fromEntries(LABEL_KEYS.map((key) => [key, z.string().max(48)])) as Record<
  (typeof LABEL_KEYS)[number],
  z.ZodString
>;
export const labelsSchema = z.object(labelShape).strict() as unknown as z.ZodType<DocumentLabels>;

export const columnsSchema = z
  .object({
    hsn: z.boolean(),
    sku: z.boolean(),
    discount: z.boolean(),
    tax: z.boolean(),
    amount: z.boolean(),
  })
  .strict();

export const historyEntrySchema: z.ZodType<HistoryEntry> = z
  .object({
    id: z.string().min(1).max(64),
    at: isoDateTime,
    text: z.string().min(1).max(240),
  })
  .strict();

export const invoiceDocSchema: z.ZodType<InvoiceDoc> = z
  .object({
    id: z.string().min(1).max(64),
    type: z.enum(DOC_TYPES),
    number: z.string().min(1).max(40),
    status: z.enum(DOC_STATUSES),
    templateId: z.string().min(1).max(40),
    issueDate: isoDate,
    dueDate: isoDate,
    currency: z.enum(CURRENCIES),
    pageSize: z.enum(PAGE_SIZES),
    dateFormat: z.enum(DATE_FORMATS),
    accent: hexColor,
    fontPair: z.enum(FONT_PAIRS),
    logoSize: z.number().finite().min(0.5).max(2),
    logoAlign: z.enum(LOGO_ALIGNS),
    business: businessProfileSchema,
    client: partySchema,
    clientId: z.string().max(64).nullable(),
    placeOfSupply: z.string().max(80),
    projectName: z.string().max(160),
    billingPeriod: z.string().max(120),
    items: z.array(lineItemSchema).max(120, 'An invoice can hold up to 120 line items.'),
    notes: z.string().max(1200),
    terms: z.string().max(1200),
    footerText: z.string().max(160),
    labels: labelsSchema,
    columns: columnsSchema,
    signatureDataUrl: nullableImage,
    signatureName: z.string().max(120),
    advancePercent: z.number().finite().min(0).max(100),
    history: z.array(historyEntrySchema).max(80),
    createdAt: isoDateTime,
    updatedAt: isoDateTime,
    paidAt: isoDateTime.nullable(),
  })
  .strict();

export const appSettingsSchema: z.ZodType<AppSettings> = z
  .object({
    business: businessProfileSchema,
    theme: z.enum(THEMES),
    defaultCurrency: z.enum(CURRENCIES),
    defaultDateFormat: z.enum(DATE_FORMATS),
  })
  .strict();

export const documentsSchema = z.array(invoiceDocSchema).max(500);
export const clientsSchema = z.array(clientSchema).max(2000);

export const pdfRequestSchema = z.object({ invoice: invoiceDocSchema }).strict();
export type PdfRequest = z.infer<typeof pdfRequestSchema>;

export const emailSendRequestSchema = z
  .object({
    invoice: invoiceDocSchema,
    to: z.string().trim().email('Enter a valid recipient email address.').max(254),
    cc: z
      .union([z.literal(''), z.string().trim().email('Enter a valid CC email address.').max(254)])
      .optional(),
    subject: z.string().trim().min(1, 'Add a subject.').max(200, 'Keep the subject under 200 characters.'),
    message: z.string().max(3000, 'Keep the message under 3000 characters.'),
    reminder: z.boolean(),
    sendCopy: z.boolean(),
    turnstileToken: z.string().min(1, 'Complete the human check.').max(2048),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.cc && value.cc.toLowerCase() === value.to.toLowerCase()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['cc'], message: 'CC must be a different address from To.' });
    }
  });

export type EmailSendRequestInput = z.infer<typeof emailSendRequestSchema>;

export const storedDocListSchema = documentsSchema;
