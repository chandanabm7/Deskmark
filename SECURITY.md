# Security Policy

**Last reviewed: December 27, 2026**

InvoiceFlow is a browser-based invoice and quote app. Invoices, clients and settings stay in `localStorage` on the user's device. The server has two data routes: `/api/pdf` renders a PDF in headless Chromium, and `/api/send-invoice` sends email through Resend after a Cloudflare Turnstile check. This document explains supported versions, how to report a concern, and the security design. It is not a guarantee that the app has no vulnerabilities.

## Supported versions

| Version | Security updates |
| --- | --- |
| Latest release | Best effort |
| Current `main` branch | Best effort |
| Older commits and forks | Not supported |

The latest deployment may be ahead of or behind the current source. Check the [updates log](problems%20and%20updates/updates.md) and [problems log](problems%20and%20updates/problems.md) before relying on a particular version.

## Reporting a vulnerability

Please do not publish exploit steps, personal data, credentials or security details in a public issue or pull request.

Private vulnerability reporting may not be enabled for this repository. If you find a vulnerability, open a minimal issue titled **"Private security report request"** with no technical details. The maintainer will use it to arrange a private channel. Send the affected commit, the component involved, the possible impact and short reproduction steps only after that channel exists. Allow reasonable time for a fix before public disclosure. There is no bug bounty and no guaranteed response time.

## Scope

Reports are welcome for security defects in the InvoiceFlow web app, its API routes (`/api/pdf`, `/api/send-invoice`, `/api/config`), the email builders, the zod validation schemas, the rate limiter, the Turnstile check and the security headers in `next.config.ts`.

Report issues in Vercel, Resend, Cloudflare, GitHub or a browser to the relevant provider. Do not test against data, accounts or systems you do not own or have permission to test. Do not delete or change data, disrupt the service, or try to expose another person's information.

## Security design and user guidance

- **No accounts and no server database.** Invoices, clients, settings, logos, signatures, custom QR images and backups stay in the browser's `localStorage` on that device. Anyone with access to the browser profile can read them. Use a device lock, keep backups in a safe place, and do not use one browser profile for several people's private invoices.
- **Server secrets.** `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY` and `MAIL_FROM_ADDRESS` are server-side only. Never put a server secret in a variable that starts with `NEXT_PUBLIC_`, in browser code, or in a committed file.
- **Public values.** `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and `NEXT_PUBLIC_SITE_URL` are public by design.
- **Fixed sender.** The From address is always `Business name <MAIL_FROM_ADDRESS>`. The browser cannot choose it. Reply-To is set to the business email on the invoice.
- **Validated input.** `/api/pdf` and `/api/send-invoice` check the request body with zod. The send route allows one To address and at most one CC.
- **Server-built email.** The HTML, plain text and attachments are built on the server from the validated invoice data. Client-supplied HTML is never used.
- **Human check.** The send route verifies the Cloudflare Turnstile token before it sends.
- **Rate limits.** The send route allows 8 sends per 10 minutes per IP on a warm instance and caps sends per day. The limiter is in memory, so each serverless instance has its own count. Use a shared store for a strict global cap.
- **Size limits.** The PDF is capped at 4 MB. Uploaded images (logo, signature, custom QR) must be PNG, JPG, WebP or GIF and at most 1.2 MB each, and are read in the browser into data URLs.
- **Email images.** The logo and payment QR are sent as inline CID attachments, not data URLs.
- **Logs.** The send route does not log email addresses, message text or invoice content.
- **Headers.** `next.config.ts` sets `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and a Content-Security-Policy. The policy allows the Cloudflare Turnstile widget on the Email dialog.
- **No tracking.** There is no analytics. Fonts are bundled in `public/fonts` and inlined into the PDF HTML, so Chromium makes no network font request.
- **No email keys.** When the email keys are missing, **Email now** is hidden and `/api/send-invoice` returns `not_configured` without sending.
- **PDF browser.** PDF and email rendering use headless Chromium (`puppeteer-core` with `@sparticuz/chromium` on Vercel) against HTML built by the app, not arbitrary user URLs.

## Known boundaries and limitations

- The app has no sign-in or access control. It serves each visitor from their own browser storage. Do not treat the deployed URL as a private, shared workspace without adding access control first.
- The Vercel deployment needs enough memory and time to run headless Chromium. A low limit returns an error; editing and printing still work.
- Dependency advisories change over time. Run a fresh dependency audit before a release.
- The project does not claim a penetration test or a security certification.

## Maintainer response

The maintainer will assess a report, confirm the affected component and impact, and fix what is confirmed based on severity. If a report affects users, the maintainer will consider a temporary mitigation and a clear note in the logs. There is no formal service-level agreement.
