import { NextRequest } from 'next/server';
import { createElement } from 'react';
import { Resend } from 'resend';
import { render } from '@react-email/render';
import { emailSendRequestSchema } from '@/types/schemas';
import type { EmailSendFailure, EmailSendResponse } from '@/types/email';
import { clientIp, jsonResponse } from '@/lib/http';
import { qrPngBuffer } from '@/lib/qr';
import { computeTotals } from '@/lib/totals';
import { renderInvoicePdf, MAX_PDF_BYTES, pdfFileName } from '@/features/pdf/renderPdf';
import { InvoiceEmail } from '@/features/email/InvoiceEmail';
import { buildEmailPaymentUri, buildEmailProps, buildEmailText } from '@/features/email/buildEmail';
import { verifyTurnstileToken } from '@/features/email/turnstile';
import { MemoryRateLimiter } from '@/lib/rateLimit';

export const runtime = 'nodejs';
export const maxDuration = 60;
export const dynamic = 'force-dynamic';

const limiter = new MemoryRateLimiter({ windowMs: 10 * 60 * 1000, maxPerWindow: 8, dailyCap: 200 });

function fail(
  code: EmailSendFailure['code'],
  error: string,
  status: number,
  retryable = false,
  headers: Record<string, string> = {},
) {
  const body: EmailSendFailure = { ok: false, code, error, retryable };
  return jsonResponse(body, status, headers);
}

const EMAIL_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']);

/** Inline email images must be raster images. SVG can carry script, so it is not attached. */
function parseDataImage(dataUrl: string): { buffer: Buffer; contentType: string; extension: string } | null {
  const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec(dataUrl);
  if (!match || !match[1] || !match[2]) return null;
  const contentType = match[1].toLowerCase();
  if (!EMAIL_IMAGE_TYPES.has(contentType)) return null;
  const extension =
    contentType === 'image/jpeg' || contentType === 'image/jpg'
      ? 'jpg'
      : contentType.split('/')[1] || 'png';
  try {
    return { buffer: Buffer.from(match[2], 'base64'), contentType, extension };
  } catch {
    return null;
  }
}

function quoteDisplayName(value: string): string {
  const clean = value.replace(/[\r\n"<>]/g, ' ').trim().slice(0, 80);
  return clean || 'InvoiceFlow';
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromAddress = process.env.MAIL_FROM_ADDRESS;
  if (!apiKey || !fromAddress || !process.env.TURNSTILE_SECRET_KEY) {
    return fail('not_configured', 'Email is not set up yet. Add the email keys from README to enable sending.', 503);
  }

  const ip = clientIp(request);
  const limit = limiter.check(ip, Date.now());
  if (!limit.ok) {
    if (limit.reason === 'daily_cap') {
      return fail('daily_cap', 'The daily email limit is reached. Try again tomorrow.', 429);
    }
    return fail('rate_limit', 'Too many email requests. Wait a few minutes and try again.', 429, true, {
      'Retry-After': String(limit.retryAfterSeconds ?? 60),
    });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('validation', 'Send a valid JSON body with the invoice email details.', 400);
  }
  const parsed = emailSendRequestSchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0]?.message ?? 'Check the email details and try again.';
    return fail('validation', first, 400);
  }
  const input = parsed.data;
  const doc = input.invoice;

  const human = await verifyTurnstileToken(input.turnstileToken, ip);
  if (!human) {
    return fail('turnstile', 'The human check failed. Complete the check and try again.', 403, true);
  }

  let pdf: Uint8Array;
  try {
    pdf = await renderInvoicePdf(doc);
  } catch {
    return fail('send_failed', 'The PDF could not be made, so the email did not send. Try again.', 500, true);
  }
  if (pdf.byteLength > MAX_PDF_BYTES) {
    return fail('pdf_too_large', 'The invoice PDF is larger than 4 MB. Reduce image sizes and try again.', 413);
  }

  const qrUri = buildEmailPaymentUri(doc, computeTotals(doc));
  let qrBuffer: Buffer | null = null;
  if (qrUri) {
    try {
      qrBuffer = await qrPngBuffer(qrUri, 420);
    } catch {
      qrBuffer = null;
    }
  }

  const logo = doc.business.logoDataUrl ? parseDataImage(doc.business.logoDataUrl) : null;
  const props = buildEmailProps(doc, {
    message: input.message,
    reminder: input.reminder,
    subject: input.subject,
    qrSrc: qrBuffer ? 'cid:upi-qr' : null,
    logoSrc: logo ? 'cid:logo' : null,
  });

  let html: string;
  try {
    html = await render(createElement(InvoiceEmail, props));
  } catch {
    return fail('send_failed', 'The email could not be built. Try again.', 500, true);
  }
  const text = buildEmailText(props);

  const attachments: Array<{
    filename: string;
    content: string;
    contentType: string;
    contentId?: string;
  }> = [
    {
      filename: pdfFileName(doc),
      content: Buffer.from(pdf).toString('base64'),
      contentType: 'application/pdf',
    },
  ];
  if (qrBuffer) {
    attachments.push({
      filename: 'upi-qr.png',
      content: qrBuffer.toString('base64'),
      contentType: 'image/png',
      contentId: 'upi-qr',
    });
  }
  if (logo) {
    attachments.push({
      filename: `logo.${logo.extension}`,
      content: logo.buffer.toString('base64'),
      contentType: logo.contentType,
      contentId: 'logo',
    });
  }

  const ccList: string[] = [];
  if (input.cc) ccList.push(input.cc);
  else if (input.sendCopy && doc.business.email.trim()) ccList.push(doc.business.email.trim());
  const filteredCc = ccList.filter((address) => address.toLowerCase() !== input.to.toLowerCase());

  const from = `${quoteDisplayName(doc.business.name)} <${fromAddress}>`;
  const replyTo = doc.business.email.trim() || undefined;

  try {
    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to: [input.to],
      cc: filteredCc.length > 0 ? filteredCc : undefined,
      replyTo,
      subject: input.subject,
      html,
      text,
      attachments,
    });
    if (result.error) {
      return fail('send_failed', 'The email did not send. Check the address and try again.', 502, true);
    }
    const id = result.data?.id ?? '';
    const success: EmailSendResponse = {
      ok: true,
      id,
      to: input.to,
      sentAt: new Date().toISOString(),
    };
    return jsonResponse(success, 200);
  } catch {
    return fail('send_failed', 'The email did not send. Check the address and try again.', 502, true);
  }
}
