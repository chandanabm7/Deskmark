# Security Policy

**Last reviewed: January 2, 2027**

Deskmark is a browser-based invoice and quote studio (formerly named InvoiceFlow). Invoices, clients, and settings stay in `localStorage` on the user's device. The server exposes three routes: `/api/config` reports whether email keys are configured, `/api/pdf` renders a PDF in headless Chromium, and `/api/send-invoice` sends email through Resend after a Cloudflare Turnstile check.

This document describes supported versions, how to report vulnerabilities, active security controls, HTTP headers, rate limits, and known boundaries. It is not a guarantee that the app has no vulnerabilities.

## Supported versions

| Version | Security updates |
| --- | --- |
| Latest release | Best effort |
| Current `main` branch | Best effort |
| Older commits and forks | Not supported |

A live deployment may be ahead of or behind the current source tree. Check the [updates log](problems%20and%20updates/updates.md) and [problems log](problems%20and%20updates/problems.md) before relying on a particular commit.

## Reporting a vulnerability

**Please do not publish exploit steps, personal data, credentials, or security details in a public issue or pull request.**

Private vulnerability reporting may not be enabled for this repository. If you discover a security issue:

1. Open a minimal issue titled **"Private security report request"** with no technical details.
2. Wait for the maintainer to arrange a private reporting channel.
3. Share the affected commit, component, potential impact, and minimal reproduction steps privately.
4. Allow reasonable time for triage and remediation before public disclosure.

There is no bug bounty program and no guaranteed response SLA.

## Scope

In-scope targets for security reports:

- The Deskmark web application (`src/app/`, `src/components/`, `src/features/`)
- API routes: `/api/config`, `/api/pdf`, `/api/send-invoice`
- Email builders and React Email templates (`src/features/email/`)
- Zod validation schemas (`src/types/schemas.ts`)
- In-memory rate limiter (`src/lib/rateLimit.ts`)
- Turnstile verification (`src/features/email/turnstile.ts`)
- PDF rendering and HTML builder (`src/features/pdf/`)
- Security headers and Content-Security-Policy (`next.config.ts`)

Please report issues in third-party platforms (Vercel, Resend, Cloudflare, GitHub, Chromium, or browsers) directly to the respective provider. Do not test against accounts, data, or deployments you do not own or have explicit permission to test. Do not disrupt service, modify data, or attempt to access another person's information.

## Security controls

### Data storage and privacy

- **No accounts and no server database.** Invoices, clients, settings, logos, signatures, custom QR images, and backups stay in the browser's `localStorage` on that device. Anyone with access to the browser profile can read them.
- **No tracking or analytics.** Fonts are bundled locally in `public/fonts` and inlined into PDF HTML so Chromium makes no external network requests for fonts. The only third-party browser script is Cloudflare Turnstile inside the Email dialog.
- **No sensitive server logging.** `/api/send-invoice` does not log email addresses, message text, or invoice content.
- **Storage key compatibility.** Browser storage keys retain the `invoiceflow:v1:` prefix so existing local data remains accessible after the rename to Deskmark.

### Secrets and configuration

- **Server-only secrets:** `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, and `MAIL_FROM_ADDRESS` must stay server-side only. Never place secrets in `NEXT_PUBLIC_` variables, client code, or committed files.
- **Public variables by design:** `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `NEXT_PUBLIC_SITE_URL` are exposed to the client.
- **Safe fallback when unconfigured:** When any required email variable is missing, **Email now** is hidden in the UI and `/api/send-invoice` returns HTTP `503` (`not_configured`) without sending.

### API validation, email safety, and PDF limits

- **Schema validation:** `/api/pdf` and `/api/send-invoice` validate every request body with zod. Email sends allow one `To` address and at most one `CC`.
- **Fixed sender:** `From` is always `Business name <MAIL_FROM_ADDRESS>` (control characters, quotes, and angle brackets are stripped from the display name and truncated to 80 characters). Clients cannot spoof the sender. `Reply-To` is set to the business email on the invoice.
- **Server-built email:** HTML, plain text, and attachments are generated strictly on the server from validated invoice data. Client-supplied HTML is never used.
- **Inline image safety:** Logo and payment QR images are sent as inline CID attachments, not data URLs. Only PNG, JPG, WebP, and GIF images are accepted for email attachments; **SVG is skipped** to avoid script-bearing SVG payloads.
- **Human verification:** `/api/send-invoice` verifies the Cloudflare Turnstile token before rendering or sending. Requests time out after **8 seconds** and treat timeouts as failures.
- **Safe PDF file names:** Both the email body and attachment use the shared `pdfFileName` helper (`src/lib/pdfFileName.ts`).
- **Size limits:** Generated PDFs are capped at **4 MB** (larger outputs return HTTP `413`). Uploaded images (logo, signature, custom QR) must be PNG, JPG, WebP, or GIF and at most **1.2 MB** each.
- **Controlled Chromium rendering:** Headless Chromium (`puppeteer-core` with `@sparticuz/chromium` on Vercel) renders HTML built by Deskmark itself, never arbitrary user-supplied URLs.

### Rate limits (per warm serverless instance)

| Route | Window | Limit per IP | Daily cap | `429` `Retry-After` header |
| --- | --- | --- | --- | --- |
| `/api/pdf` | 10 minutes | 30 requests | 2,000 requests | Yes |
| `/api/send-invoice` | 10 minutes | 8 requests | 200 requests | Yes (window limit) |

The rate limiter (`src/lib/rateLimit.ts`) is in-memory per serverless instance, prunes stale keys, and caps tracked keys at 5,000 to bound memory usage. Because serverless instances do not share memory, these limits are best effort; deploy a shared store (such as Redis/Upstash) if strict global enforcement is required.

### HTTP security headers (`next.config.ts`)

| Header | Value |
| --- | --- |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `DENY` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Content-Security-Policy` | `default-src 'self'`, `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com` (plus `'unsafe-eval'` in dev only), `style-src 'self' 'unsafe-inline'`, `img-src 'self' data: blob:`, `font-src 'self' data:`, `connect-src 'self' https://challenges.cloudflare.com`, `frame-src https://challenges.cloudflare.com`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'` |

`poweredByHeader` is disabled in `next.config.ts`.

## User and deployer checklist

- Lock your device and browser profile if you store private invoices locally.
- Store exported JSON backups in a secure location; they contain unencrypted business and client data.
- Do not share a single browser profile across multiple people's private invoices.
- Verify your Resend sending domain with **SPF and DKIM** before sending to clients.
- Configure your production domain inside the Cloudflare Turnstile widget.
- Run a fresh dependency audit (e.g., `npm audit` or `bun pm ls`) before production releases.

## Known boundaries and limitations

- Deskmark has no authentication or multi-user access control. Do not treat a public deployment as a shared private workspace without adding authentication first.
- In-memory rate limits do not synchronize across multiple serverless instances.
- Headless Chromium requires sufficient memory and execution time on Vercel; constrained plans return an error while editing and browser printing continue to work.
- Dependency advisories change over time; the project does not claim a formal penetration test or security certification.

## Maintainer response

The maintainer will review incoming reports, confirm the affected component and impact, and prioritize verified fixes by severity. When appropriate, temporary mitigations and notes will be added to the project logs. There is no formal service-level agreement.
