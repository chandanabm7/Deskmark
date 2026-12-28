import type { NextRequest } from 'next/server';
import { pdfRequestSchema } from '@/types/schemas';
import { clientIp, jsonResponse } from '@/lib/http';
import { MemoryRateLimiter } from '@/lib/rateLimit';
import { pdfFileName, renderInvoicePdf } from '@/features/pdf/renderPdf';
import { MAX_PDF_BYTES } from '@/features/pdf/renderPdf';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

// Headless Chromium is costly, so one IP cannot start unlimited renders.
const limiter = new MemoryRateLimiter({ windowMs: 10 * 60 * 1000, maxPerWindow: 30, dailyCap: 2000 });

export async function POST(request: NextRequest) {
  const limit = limiter.check(clientIp(request), Date.now());
  if (!limit.ok) {
    return jsonResponse(
      { error: 'Too many PDF requests. Wait a few minutes and try again.' },
      429,
      { 'Retry-After': String(limit.retryAfterSeconds ?? 600) },
    );
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Send a valid JSON body with an invoice.' }, 400);
  }
  const parsed = pdfRequestSchema.safeParse(body);
  if (!parsed.success) {
    return jsonResponse({ error: 'The invoice data is not valid. Check the fields and try again.' }, 400);
  }
  try {
    const pdf = await renderInvoicePdf(parsed.data.invoice);
    if (pdf.byteLength > MAX_PDF_BYTES) {
      return jsonResponse({ error: 'The PDF is larger than 4 MB. Reduce logo or signature image sizes.' }, 413);
    }
    return new Response(Buffer.from(pdf), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Length': String(pdf.byteLength),
        'Content-Disposition': `attachment; filename="${pdfFileName(parsed.data.invoice)}"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return jsonResponse(
      { error: 'The PDF could not be made. Try again, or download it after removing large images.' },
      500,
    );
  }
}
