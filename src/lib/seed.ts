import type { AppSettings, Client, InvoiceDoc } from '@/types/document';
import { addDays, toIsoDate, todayIso } from './dates';
import { createDraftDocument, createHistoryEntry, createLineItem, partyFromClient } from './document';
import { getTemplate } from '@/features/templates/registry';

export const CLIENT_NIMBUS_ID = 'client_nimbus';
export const CLIENT_MERIDIAN_ID = 'client_meridian';

export function createDefaultSettings(): AppSettings {
  return {
    theme: 'light',
    defaultCurrency: 'INR',
    defaultDateFormat: 'dd MMM yyyy',
    business: {
      name: 'Acme Studio',
      email: 'hello@acmestudio.in',
      phone: '+91 98200 41234',
      address: '301, Sunrise Chambers, 12 Linking Road, Bandra West, Mumbai 400050',
      gstin: '27ABCDE1234F1Z5',
      state: 'Maharashtra',
      upiId: 'acmestudio@okhdfcbank',
      bankName: 'HDFC Bank',
      accountName: 'Acme Studio',
      accountNumber: '50200078451234',
      ifsc: 'HDFC0000123',
      logoDataUrl: null,
    },
  };
}

export function createSeedClients(now: Date): Client[] {
  const created = new Date(now.getTime() - 30 * 86_400_000).toISOString();
  return [
    {
      id: CLIENT_NIMBUS_ID,
      name: 'Nimbus Foods Pvt Ltd',
      contact: 'Riya Shah',
      email: 'riya.shah@nimbusfoods.in',
      phone: '+91 80 4123 7788',
      address: '4th Floor, Prestige Towers, 99 Residency Road, Bengaluru 560025',
      gstin: '29AACCN1234M1Z2',
      state: 'Karnataka',
      createdAt: created,
      updatedAt: created,
    },
    {
      id: CLIENT_MERIDIAN_ID,
      name: 'Meridian Yoga Studio',
      contact: 'Meera Iyer',
      email: 'meera@meridianyoga.in',
      phone: '+91 98200 77112',
      address: '2nd Floor, Om Chambers, FC Road, Pune 411004',
      gstin: '',
      state: 'Maharashtra',
      createdAt: created,
      updatedAt: created,
    },
  ];
}

export function createSeedDocuments(now: Date, clients: Client[] = createSeedClients(now)): InvoiceDoc[] {
  const settings = createDefaultSettings();
  const today = todayIso(now);
  const iso = (offsetMs: number) => new Date(now.getTime() - offsetMs).toISOString();
  const hour = 3_600_000;
  const day = 24 * hour;
  const nimbus = clients.find((c) => c.id === CLIENT_NIMBUS_ID);
  const meridian = clients.find((c) => c.id === CLIENT_MERIDIAN_ID);

  // INV-0042: the open draft. Rs 10,000 + 18% IGST = Rs 11,800 (Karnataka supply).
  const classic = getTemplate('classic');
  const draft = createDraftDocument({
    template: classic,
    type: 'invoice',
    number: 'INV-0042',
    settings,
    nowIso: iso(2 * hour),
    issueDate: today,
    dueDate: addDays(today, 15),
    client: nimbus ? { ...partyFromClient(nimbus), id: nimbus.id } : undefined,
  });
  const invoice42: InvoiceDoc = {
    ...draft,
    notes: 'Covers the brand style guide, logo files and eight launch posts.',
    terms: 'Payment due within 15 days. Bank transfer or UPI preferred.',
    items: [
      createLineItem({
        description: 'Brand identity design',
        hsn: '998391',
        quantity: 1,
        ratePaise: 750_000,
        taxPercent: 18,
      }),
      createLineItem({
        description: 'Social launch kit, eight posts',
        hsn: '998391',
        quantity: 1,
        ratePaise: 250_000,
        taxPercent: 18,
      }),
    ],
    history: [
      createHistoryEntry('Created', iso(2 * hour)),
      createHistoryEntry('Template changed to Classic', iso(hour)),
    ],
    createdAt: iso(2 * hour),
    updatedAt: iso(10 * 60_000),
  };

  // INV-0041: a paid invoice in the same month, on the Elegant template (Maharashtra supply).
  const elegant = getTemplate('elegant');
  const paidBase = createDraftDocument({
    template: elegant,
    type: 'invoice',
    number: 'INV-0041',
    settings,
    nowIso: iso(26 * day),
    issueDate: addDays(today, -26),
    dueDate: addDays(today, -11),
    client: meridian ? { ...partyFromClient(meridian), id: meridian.id } : undefined,
  });
  const invoice41: InvoiceDoc = {
    ...paidBase,
    status: 'paid',
    paidAt: iso(12 * day),
    items: [
      createLineItem({
        description: 'Studio website refresh',
        hsn: '998314',
        quantity: 1,
        ratePaise: 2_800_000,
        taxPercent: 18,
      }),
      createLineItem({
        description: 'Booking page maintenance, November',
        hsn: '998314',
        quantity: 1,
        ratePaise: 350_000,
        taxPercent: 18,
      }),
    ],
    notes: 'Paid by UPI. Thank you for the continued work.',
    terms: 'Payment due within 15 days.',
    history: [
      createHistoryEntry('Created', iso(26 * day)),
      createHistoryEntry('Emailed to meera@meridianyoga.in', iso(25 * day)),
      createHistoryEntry('Marked paid', iso(12 * day)),
    ],
    createdAt: iso(26 * day),
    updatedAt: iso(12 * day),
  };

  // QT-0011: an open quotation on the Sidebar template (Karnataka supply).
  const sidebar = getTemplate('sidebar');
  const quoteBase = createDraftDocument({
    template: sidebar,
    type: 'quote',
    number: 'QT-0011',
    settings,
    nowIso: iso(2 * day),
    issueDate: addDays(today, -2),
    dueDate: addDays(today, 13),
    client: nimbus ? { ...partyFromClient(nimbus), id: nimbus.id } : undefined,
  });
  const quote11: InvoiceDoc = {
    ...quoteBase,
    status: 'sent',
    items: [
      createLineItem({
        description: 'Festive campaign key visual',
        hsn: '998391',
        quantity: 1,
        ratePaise: 4_500_000,
        taxPercent: 18,
      }),
      createLineItem({
        description: 'Packaging adaptation for three SKUs',
        hsn: '998391',
        quantity: 1,
        ratePaise: 1_800_000,
        taxPercent: 18,
      }),
      createLineItem({
        description: 'Retouching, up to twelve images',
        hsn: '998391',
        quantity: 12,
        ratePaise: 120_000,
        taxPercent: 18,
      }),
    ],
    notes: 'Scope covers one key visual, three packaging adaptations and up to twelve retouched images.',
    terms: 'Quote valid for 15 days. Work starts on written acceptance and a 30% advance.',
    history: [
      createHistoryEntry('Created', iso(2 * day)),
      createHistoryEntry('Emailed to riya.shah@nimbusfoods.in', iso(day)),
    ],
    createdAt: iso(2 * day),
    updatedAt: iso(day),
  };

  return [invoice42, quote11, invoice41];
}

/** Deterministic sample data for thumbnails when the person has no documents yet. */
export function createSamplePreviewDocument(templateId: string, type: 'invoice' | 'quote' = 'invoice'): InvoiceDoc {
  const now = new Date();
  const docs = createSeedDocuments(now);
  const source = docs[0]!;
  const template = getTemplate(templateId);
  return {
    ...source,
    id: `preview_${templateId}`,
    type,
    number: type === 'quote' ? 'QT-0011' : 'INV-0042',
    templateId: template.id,
    accent: template.defaultAccent,
    fontPair: template.fonts,
    columns: { ...template.defaultColumns },
    advancePercent: template.variant === 'proforma' ? 30 : 0,
    labels: resolvePreviewLabels(templateId, type),
    dueDate: type === 'quote' ? addDays(todayIso(now), 13) : addDays(todayIso(now), 15),
    projectName: 'Brand launch',
    billingPeriod: '1 Dec to 15 Dec',
    status: type === 'quote' ? 'sent' : 'draft',
  };
}

function resolvePreviewLabels(templateId: string, type: 'invoice' | 'quote'): InvoiceDoc['labels'] {
  // Imported lazily through the registry to keep the helper usable in client-only previews.
  const template = getTemplate(templateId);
  const isQuote = type === 'quote';
  const base: InvoiceDoc['labels'] = {
    ...(createDraftDocument({
      template,
      type,
      number: 'INV-0001',
      settings: createDefaultSettings(),
      nowIso: new Date().toISOString(),
    }).labels),
  };
  if (isQuote) base.documentTitle = 'Quotation';
  return base;
}

export function seedIsoDate(now: Date): string {
  return toIsoDate(now);
}
