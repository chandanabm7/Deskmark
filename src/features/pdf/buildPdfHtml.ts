import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createElement } from 'react';
import { renderToReadableStream } from 'react-dom/server.edge';
import type { InvoiceDoc } from '@/types/document';
import { PAGE_DIMENSIONS, paginateDocument } from '@/lib/pagination';
import { InvoiceDocument } from '@/features/templates/InvoiceDocument';
import { DOCUMENT_CSS } from '@/features/templates/documentStyles';
import { FONT_FILES } from '@/features/templates/fontFaces';
import { getTemplate } from '@/features/templates/registry';

let embeddedFontCss: Promise<string> | null = null;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Inline the bundled fonts as data URLs. PDF rendering never fetches a font over the network. */
async function getEmbeddedFontCss(): Promise<string> {
  if (!embeddedFontCss) {
    embeddedFontCss = (async () => {
      let css = DOCUMENT_CSS;
      await Promise.all(
        FONT_FILES.map(async (file) => {
          const buffer = await readFile(path.join(process.cwd(), 'public', 'fonts', file));
          const dataUrl = `data:font/woff2;base64,${buffer.toString('base64')}`;
          css = css.split(`url('/fonts/${file}')`).join(`url('${dataUrl}')`);
        }),
      );
      return css;
    })().catch((error) => {
      embeddedFontCss = null;
      throw error;
    });
  }
  return embeddedFontCss;
}

async function renderMarkup(doc: InvoiceDoc): Promise<string> {
  const stream = await renderToReadableStream(createElement(InvoiceDocument, { doc, editable: false }));
  await stream.allReady;
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let markup = '';
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    markup += decoder.decode(value, { stream: true });
  }
  markup += decoder.decode();
  return markup;
}

/** Server-rendered HTML for one invoice. Uses the same InvoiceDocument and CSS as the screen. */
export async function buildPdfHtml(doc: InvoiceDoc): Promise<string> {
  const template = getTemplate(doc.templateId);
  const dims = PAGE_DIMENSIONS[doc.pageSize];
  const pageCount = paginateDocument(doc, template).pageCount;
  const css = await getEmbeddedFontCss();
  const markup = await renderMarkup(doc);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=${dims.width}, initial-scale=1" />
<title>${escapeHtml(doc.labels.documentTitle)} ${escapeHtml(doc.number)}</title>
<style>
${css}
@page { size: ${dims.width}px ${dims.height}px; margin: 0; }
html, body { margin: 0; padding: 0; background: #FFFFFF; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { width: ${dims.width}px; }
.if-doc { display: block !important; gap: 0 !important; }
.if-page { margin: 0 auto !important; box-shadow: none !important; break-after: page; page-break-after: always; }
.if-page:last-child { break-after: auto; page-break-after: auto; }
${pageCount > 1 ? '' : '/* single page */'}
</style>
</head>
<body>${markup}</body>
</html>`;
}
