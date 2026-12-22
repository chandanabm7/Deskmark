import { jsonResponse } from '@/lib/http';

export const dynamic = 'force-dynamic';

export function GET() {
  const emailConfigured = Boolean(
    process.env.RESEND_API_KEY &&
      process.env.MAIL_FROM_ADDRESS &&
      process.env.TURNSTILE_SECRET_KEY &&
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  );
  return jsonResponse({ emailConfigured });
}
