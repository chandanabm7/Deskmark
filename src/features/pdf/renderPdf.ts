import type { InvoiceDoc } from '@/types/document';
import { PAGE_DIMENSIONS } from '@/lib/pagination';
import { getTemplate } from '@/features/templates/registry';
import { buildPdfHtml } from './buildPdfHtml';
import { getPdfBrowser } from './browser';

export const MAX_PDF_BYTES = 4 * 1024 * 1024;

/**
 * Render an invoice with headless Chromium. The page is the same component and CSS
 * as the editor, with JavaScript disabled, so the PDF is real vector text.
 */
export async function renderInvoicePdf(doc: InvoiceDoc): Promise<Uint8Array> {
  const template = getTemplate(doc.templateId);
  const dims = PAGE_DIMENSIONS[doc.pageSize];
  const html = await buildPdfHtml(doc);
  const browser = await getPdfBrowser();
  const page = await browser.newPage();
  try {
    await page.setJavaScriptEnabled(false);
    await page.setViewport({ width: dims.width, height: dims.height, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: ['load'], timeout: 30_000 });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      await Promise.all(
        Array.from(document.images).map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener('load', () => resolve(), { once: true });
                img.addEventListener('error', () => resolve(), { once: true });
              }),
        ),
      );
    });
    const pdf = await page.pdf({
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: '0', right: '0', bottom: '0', left: '0' },
      timeout: 30_000,
    });
    void template;
    return new Uint8Array(pdf);
  } finally {
    await page.close().catch(() => undefined);
  }
}

export function pdfFileName(doc: Pick<InvoiceDoc, 'number'>): string {
  const safe = doc.number.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'invoice';
  return `${safe}.pdf`;
}
