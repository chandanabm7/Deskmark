import type { InvoiceDoc } from '@/types/document';

export function pdfFileName(doc: Pick<InvoiceDoc, 'number'>): string {
  const safe = doc.number.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '') || 'invoice';
  return `${safe}.pdf`;
}

/** Ask the server for the pixel-matched PDF and save it through a temporary link. */
export async function downloadInvoicePdf(doc: InvoiceDoc): Promise<{ ok: boolean; error?: string }> {
  try {
    const response = await fetch('/api/pdf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoice: doc }),
    });
    if (!response.ok) {
      const body = (await response.json().catch(() => null)) as { error?: string } | null;
      return { ok: false, error: body?.error ?? 'The PDF could not be made. Try again.' };
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = pdfFileName(doc);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
    return { ok: true };
  } catch {
    return { ok: false, error: 'The PDF could not be downloaded. Check your connection and try again.' };
  }
}
