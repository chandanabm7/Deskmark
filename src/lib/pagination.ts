import type { ColumnKey, DocumentColumns, InvoiceDoc, LineItem, PageSize } from '@/types/document';
import type { TemplateConfig, TemplateDensity, TemplateLayoutId } from '@/types/template';

export const PAGE_DIMENSIONS: Record<PageSize, { width: number; height: number }> = {
  A4: { width: 794, height: 1123 },
  Letter: { width: 816, height: 1056 },
};

export interface LayoutMetrics {
  /** Top + bottom page padding, footer included. */
  padY: number;
  /** Space used by the full header on page 1. */
  firstHeader: number;
  /** Space used by the compact continuation header. */
  contHeader: number;
  /** Base tail: totals, amount in words and footer. Extra blocks are added per document. */
  tailBase: number;
  /** Width of the items table in the 794px layout. */
  tableWidth: number;
  /** Average character width as a fraction of the font size, used for wrapped line counts. */
  charWidthFactor: number;
}

/** Capacities include everything above the table (header, parties, table header) and the footer. */
export const LAYOUT_METRICS: Record<TemplateLayoutId, LayoutMetrics> = {
  classic: { padY: 100, firstHeader: 245, contHeader: 100, tailBase: 160, tableWidth: 690, charWidthFactor: 0.58 },
  grid: { padY: 96, firstHeader: 290, contHeader: 90, tailBase: 180, tableWidth: 690, charWidthFactor: 0.56 },
  minimal: { padY: 132, firstHeader: 310, contHeader: 95, tailBase: 150, tableWidth: 650, charWidthFactor: 0.56 },
  band: { padY: 100, firstHeader: 338, contHeader: 96, tailBase: 160, tableWidth: 682, charWidthFactor: 0.6 },
  sidebar: { padY: 84, firstHeader: 84, contHeader: 72, tailBase: 170, tableWidth: 428, charWidthFactor: 0.57 },
  boardroom: { padY: 96, firstHeader: 280, contHeader: 90, tailBase: 180, tableWidth: 690, charWidthFactor: 0.6 },
  studio: { padY: 120, firstHeader: 340, contHeader: 95, tailBase: 150, tableWidth: 654, charWidthFactor: 0.56 },
  thermal: { padY: 110, firstHeader: 300, contHeader: 72, tailBase: 190, tableWidth: 430, charWidthFactor: 0.62 },
  hourly: { padY: 100, firstHeader: 360, contHeader: 95, tailBase: 170, tableWidth: 690, charWidthFactor: 0.56 },
  'due-first': { padY: 100, firstHeader: 320, contHeader: 95, tailBase: 150, tableWidth: 690, charWidthFactor: 0.6 },
  compact: { padY: 72, firstHeader: 150, contHeader: 60, tailBase: 80, tableWidth: 706, charWidthFactor: 0.55 },
};

const DENSITY: Record<TemplateDensity, { font: number; line: number; pad: number; min: number }> = {
  airy: { font: 12, line: 17, pad: 8, min: 42 },
  regular: { font: 11.5, line: 16, pad: 7, min: 34 },
  dense: { font: 10.5, line: 14.5, pad: 5, min: 28 },
};

export const COLUMN_WIDTH_PCT: Record<ColumnKey, number> = {
  sku: 9,
  hsn: 10,
  tax: 7,
  discount: 9,
  amount: 13,
};

const QTY_WIDTH = 7;
const RATE_WIDTH = 12;

export interface RowStyleMetrics {
  fontSize: number;
  lineHeight: number;
  padY: number;
  minRow: number;
  charsPerLine: number;
}

export function rowStyleMetrics(
  template: TemplateConfig,
  columns: DocumentColumns,
  pageSize: PageSize,
): RowStyleMetrics {
  const layout = LAYOUT_METRICS[template.layout];
  const density = DENSITY[template.density];
  // Compact is even tighter than dense on a normal template.
  const fontSize = template.layout === 'compact' ? 9.5 : density.font;
  const lineHeight = template.layout === 'compact' ? 13 : density.line;
  const padY = template.layout === 'compact' ? 3.5 : density.pad;
  const minRow = template.layout === 'compact' ? 23 : density.min;
  let otherPct = QTY_WIDTH + RATE_WIDTH;
  for (const key of Object.keys(COLUMN_WIDTH_PCT) as ColumnKey[]) {
    if (columns[key]) otherPct += COLUMN_WIDTH_PCT[key];
  }
  const descWidth = layout.tableWidth * (1 - otherPct / 100);
  const usable = descWidth - 12;
  const charsPerLine = Math.max(8, Math.floor(usable / (fontSize * layout.charWidthFactor)));
  void pageSize;
  return { fontSize, lineHeight, padY, minRow, charsPerLine };
}

/** Count wrapped lines for a description, including explicit newlines and long unbroken words. */
export function countWrappedLines(text: string, charsPerLine: number): number {
  const limit = Math.max(1, Math.floor(charsPerLine));
  const paragraphs = text.split(/\r?\n/);
  let lines = 0;
  for (const paragraph of paragraphs) {
    if (paragraph.trim() === '') {
      lines += 1;
      continue;
    }
    let current = 0;
    let paragraphLines = 1;
    for (const word of paragraph.split(/\s+/)) {
      if (!word) continue;
      const wordLength = word.length;
      if (current === 0) {
        if (wordLength <= limit) {
          current = wordLength;
        } else {
          paragraphLines += Math.floor(wordLength / limit);
          current = wordLength % limit;
          if (current === 0) {
            current = 0;
            paragraphLines -= 1;
            current = limit;
          }
        }
      } else if (current + 1 + wordLength <= limit) {
        current += 1 + wordLength;
      } else {
        paragraphLines += 1;
        if (wordLength <= limit) {
          current = wordLength;
        } else {
          paragraphLines += Math.floor(wordLength / limit);
          current = wordLength % limit || limit;
        }
      }
    }
    lines += paragraphLines;
  }
  return Math.max(1, lines);
}

/** Estimated row height in px. Deliberately conservative so rows never spill off the page. */
export function estimateRowHeight(description: string, metrics: RowStyleMetrics): number {
  const lines = countWrappedLines(description || ' ', metrics.charsPerLine);
  return Math.max(metrics.minRow, Math.ceil(lines * metrics.lineHeight + metrics.padY * 2 + 2));
}

export interface PaginationOptions {
  template: TemplateConfig;
  columns: DocumentColumns;
  pageSize: PageSize;
  hasBlockBelow?: boolean;
  hasSignature?: boolean;
  isProforma?: boolean;
  isGst?: boolean;
  extraTail?: number;
}

export interface PaginatedItems {
  pages: Array<{ items: LineItem[]; startIndex: number }>;
  pageCount: number;
  rowHeights: number[];
  firstPageCapacity: number;
  nextPageCapacity: number;
  lastPageTail: number;
  pageWidth: number;
  pageHeight: number;
}

export function computePageCapacities(options: PaginationOptions): {
  firstCap: number;
  nextCap: number;
  tail: number;
  pageWidth: number;
  pageHeight: number;
  metrics: RowStyleMetrics;
} {
  const dims = PAGE_DIMENSIONS[options.pageSize];
  const layout = LAYOUT_METRICS[options.template.layout];
  const firstCap = dims.height - layout.padY - layout.firstHeader;
  const nextCap = dims.height - layout.padY - layout.contHeader;
  const extra = options.extraTail ?? 0;
  const blockAdd = options.hasBlockBelow ? Math.max(100, extra) : 0;
  const signatureAdd = options.hasSignature ? 34 : 0;
  const gstAdd = options.isGst ? 58 : 0;
  const proformaAdd = options.isProforma ? 72 : 0;
  let tail = layout.tailBase + blockAdd + signatureAdd + gstAdd + proformaAdd;
  // Always leave at least 120px for one row on the last page.
  tail = Math.min(tail, Math.max(0, nextCap - 120));
  return {
    firstCap,
    nextCap,
    tail,
    pageWidth: dims.width,
    pageHeight: dims.height,
    metrics: rowStyleMetrics(options.template, options.columns, options.pageSize),
  };
}

/**
 * Fill pages from the back. Last page capacity excludes the tail. This guarantees
 * totals, notes and payment blocks fit on the last page, and no row is split.
 */
export function paginateItems(items: LineItem[], options: PaginationOptions): PaginatedItems {
  const { firstCap, nextCap, tail, pageWidth, pageHeight, metrics } = computePageCapacities(options);
  const rowHeights = items.map((item) => estimateRowHeight(item.description, metrics));
  const total = rowHeights.reduce((a, b) => a + b, 0);
  const sumHeights = (from: number, to: number) => rowHeights.slice(from, to).reduce((a, b) => a + b, 0);

  let pageCount = 1;
  const capacityFor = (n: number) => {
    if (n === 1) return Math.max(0, firstCap - tail);
    return Math.max(0, firstCap + (n - 1) * nextCap - tail);
  };
  while (capacityFor(pageCount) < total) pageCount += 1;

  const pages: Array<{ items: LineItem[]; startIndex: number }> = Array.from({ length: pageCount }, () => ({
    items: [],
    startIndex: 0,
  }));

  let end = items.length;
  let usedBefore = total;
  for (let p = pageCount - 1; p >= 0; p -= 1) {
    const isLast = p === pageCount - 1;
    const cap = p === 0 ? (isLast ? firstCap - tail : firstCap) : isLast ? nextCap - tail : nextCap;
    let start = end;
    let used = 0;
    while (start > 0 && used + (rowHeights[start - 1] ?? 0) <= cap) {
      used += rowHeights[start - 1] ?? 0;
      start -= 1;
    }
    // Guard against an impossible row: always place at least one row on a page.
    if (start === end && end > 0) {
      start = end - 1;
      used = rowHeights[end - 1] ?? 0;
    }
    pages[p] = { items: items.slice(start, end), startIndex: start };
    usedBefore = sumHeights(0, start);
    end = start;
  }
  void usedBefore;

  return {
    pages,
    pageCount,
    rowHeights,
    firstPageCapacity: firstCap,
    nextPageCapacity: nextCap,
    lastPageTail: tail,
    pageWidth,
    pageHeight,
  };
}

type PaginationDoc = Pick<
  InvoiceDoc,
  'items' | 'columns' | 'pageSize' | 'notes' | 'terms' | 'business' | 'signatureDataUrl' | 'type' | 'templateId'
>;

/** Document-level pagination. The same function runs in the editor, on the server and in tests. */
export function paginateDocument(doc: PaginationDoc, template: TemplateConfig): PaginatedItems {
  const hasUpi = Boolean(doc.business.upiId.trim()) && template.supports.upiQr;
  const hasBank = Boolean(
    doc.business.bankName.trim() || doc.business.accountNumber.trim() || doc.business.ifsc.trim(),
  );
  const paymentHeight = hasUpi || hasBank ? 118 : 0;
  const noteChars = 42;
  const notesHeight = doc.notes.trim() ? 24 + countWrappedLines(doc.notes, noteChars) * 14 : 0;
  const termsHeight = doc.terms.trim() ? 24 + countWrappedLines(doc.terms, noteChars) * 14 : 0;
  const textHeight = notesHeight + termsHeight > 0 ? notesHeight + termsHeight + 12 : 0;
  const blockHeight = Math.max(paymentHeight, textHeight);
  const hasBlockBelow = blockHeight > 0;
  const extraTail = Math.max(100, blockHeight + 16);
  const isQuotation = template.variant === 'quotation';
  return paginateItems(doc.items, {
    template,
    columns: doc.columns,
    pageSize: doc.pageSize,
    hasBlockBelow,
    extraTail: extraTail + (isQuotation ? 44 : 0),
    hasSignature: template.supports.signature,
    isGst: template.variant === 'gst' || template.variant === 'retail',
    isProforma: template.variant === 'proforma',
  });
}
