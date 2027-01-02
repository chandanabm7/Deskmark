# Security Policy

**Project:** Deskmark (`chandanabm7/Deskmark`, formerly InvoiceFlow)  
**Last reviewed:** January 2, 2027  
**Security model:** Local-first browser storage with stateless Next.js API routes for PDF generation and email delivery

Deskmark is a browser-based invoice and quote studio. Invoices, clients, settings, logos, signatures, and custom QR images remain in `localStorage` on the user's device. The server exposes three API routes:

- `GET /api/config` — reports whether server-side email keys are configured
- `POST /api/pdf` — renders a validated invoice to PDF in headless Chromium
- `POST /api/send-invoice` — verifies Cloudflare Turnstile, renders the PDF, and sends email via Resend

This policy explains supported versions, how to report security issues, the security architecture and controls enforced in code, and known boundaries. It is not a formal security certification or guarantee that no vulnerabilities exist.

---

## Table of Contents

- [Supported Versions](#supported-versions)
- [Reporting a Vulnerability](#reporting-a-vulnerability)
- [Safe Harbor](#safe-harbor)
- [Scope](#scope)
- [Security Architecture & Trust Boundaries](#security-architecture--trust-boundaries)
- [Security Controls](#security-controls)
  - [Client Storage & Privacy](#client-storage--privacy)
  - [Secrets & Environment Variables](#secrets--environment-variables)
  - [Input Validation (`zod`)](#input-validation-zod)
  - [Email Safety & Anti-Spoofing](#email-safety--anti-spoofing)
  - [PDF & Headless Chromium Isolation](#pdf--headless-chromium-isolation)
  - [Turnstile Verification](#turnstile-verification)
  - [Rate Limiting](#rate-limiting)
  - [HTTP Security Headers & CSP](#http-security-headers--csp)
- [Operational Checklists](#operational-checklists)
- [Known Risks & Accepted Limitations](#known-risks--accepted-limitations)
- [Maintainer Response Process](#maintainer-response-process)

---

## Supported Versions

| Version | Security Updates |
| --- | --- |
| Latest release | Best effort |
| Current `main` branch | Best effort |
| Older commits and forks | Not supported |

Live deployments may be ahead of or behind `main`. Review the [updates log](problems%20and%20updates/updates.md) and [problems log](problems%20and%20updates/problems.md) for the exact state of each release.

---

## Reporting a Vulnerability

**Do not disclose exploit steps, proof-of-concept payloads, personal data, credentials, or sensitive details in a public GitHub issue, discussion, or pull request.**

Private vulnerability reporting may not be enabled on this repository. To report a security issue privately:

1. Open a minimal issue titled **"Private security report request"** with **no technical details**.
2. Wait for the maintainer to provide a private communication channel.
3. Once the channel is open, include:
   - Affected commit SHA or branch
   - Component / file path / API route involved
   - Potential impact and realistic attack scenario
   - Minimal steps to reproduce
   - Any suggested remediation (optional)
4. Give the maintainer reasonable time to investigate and patch before any public disclosure.

There is no bug bounty program and no guaranteed response SLA.

---

## Safe Harbor

If you report a vulnerability in good faith:

- Only test against your own local instance or a deployment you own or have explicit written permission to test.
- Do not access, modify, or delete data belonging to other users.
- Do not perform denial-of-service, load-flooding, or spam testing against live email/PDF endpoints.
- Follow coordinated disclosure by giving the maintainer time to fix confirmed issues before publishing details.

---

## Scope

### In scope

- Next.js web application (`src/app/`, `src/components/`, `src/features/`)
- API routes: `GET /api/config`, `POST /api/pdf`, `POST /api/send-invoice`
- Zod validation schemas (`src/types/schemas.ts`)
- Email builders and React Email templates (`src/features/email/`)
- In-memory rate limiter (`src/lib/rateLimit.ts`) and IP/JSON helpers (`src/lib/http.ts`)
- Cloudflare Turnstile verification (`src/features/email/turnstile.ts`)
- PDF HTML builder and Chromium launcher (`src/features/pdf/`)
- File upload reader and PDF file name sanitizer (`src/lib/imageFile.ts`, `src/lib/pdfFileName.ts`)
- HTTP security headers and Content-Security-Policy (`next.config.ts`)

### Out of scope

- Vulnerabilities in upstream/third-party services (Vercel, Resend, Cloudflare, GitHub, Chromium, or user browsers) — report these directly to the respective provider
- Attacks requiring physical access to an unlocked user device or browser profile
- Automated email/SMS bombing against third-party addresses
- Theoretical findings without a concrete security impact in this architecture

---

## Security Architecture & Trust Boundaries

```mermaid
flowchart LR
    subgraph Device["User Device (Trusted by User Only)"]
        UI["Deskmark Browser UI"]
        LS[("localStorage<br/>invoiceflow:v1:*")]
        UI <--> LS
    end

    subgraph Edge["Server Boundary (Next.js / Vercel Node.js)"]
        CFG["GET /api/config"]
        PDF["POST /api/pdf<br/>zod + rate limit + 4 MB cap"]
        SEND["POST /api/send-invoice<br/>zod + rate limit + Turnstile"]
        CHR["Headless Chromium<br/>app-built HTML + inlined fonts"]
        PDF --> CHR
        SEND --> CHR
    end

    subgraph Ext["External Services"]
        CF["Cloudflare Turnstile<br/>siteverify (8 s timeout)"]
        RS["Resend API<br/>fixed MAIL_FROM_ADDRESS"]
    end

    UI -->|"Config probe"| CFG
    UI -->|"Invoice JSON"| PDF
    UI -->|"Invoice + email + token"| SEND
    SEND --> CF
    SEND --> RS
```

Key trust-boundary rules:

1. **All browser data is untrusted on the server.** Every request body to `/api/pdf` and `/api/send-invoice` is strictly parsed with `zod` (`.strict()` rejects unexpected keys).
2. **Client-supplied HTML is never executed or emailed.** Both the PDF HTML and email HTML/text are constructed exclusively on the server from validated structured fields.
3. **No server persistence.** Deskmark does not store invoices, clients, emails, or uploaded images on the server after a request completes.

---

## Security Controls

### Client Storage & Privacy

- **Local-only data.** Invoices, clients, settings, logos, signatures, and custom QR images remain in `localStorage` on one browser profile. There are no user accounts and no server database.
- **No analytics or tracking.** No telemetry scripts load in the browser. All fonts are bundled locally in `public/fonts` and inlined into PDF HTML. The only external browser script is Cloudflare Turnstile on the Email dialog.
- **No sensitive server logging.** `/api/send-invoice` does not log recipient addresses, message bodies, or invoice contents.
- **Storage key compatibility.** Keys keep the `invoiceflow:v1:` prefix in `src/lib/storage.ts` so pre-rename saved data continues to load cleanly.

### Secrets & Environment Variables

| Variable | Visibility | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | **Server-only** | Authenticates `/api/send-invoice` with Resend |
| `MAIL_FROM_ADDRESS` | **Server-only** | Fixed verified sender address |
| `TURNSTILE_SECRET_KEY` | **Server-only** | Secret used to verify Turnstile tokens server-side |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public (browser) | Turnstile widget site key |
| `NEXT_PUBLIC_SITE_URL` | Public (browser) | Canonical site URL for metadata, `robots.txt`, and `sitemap.xml` |
| `CHROME_EXECUTABLE_PATH` | Local dev only | Optional path to local Chrome/Chromium binary |

- Never prefix server secrets with `NEXT_PUBLIC_` or commit `.env.local`.
- **Fail-safe when unconfigured:** if any required email variable (`RESEND_API_KEY`, `MAIL_FROM_ADDRESS`, or `TURNSTILE_SECRET_KEY`) is missing, `/api/send-invoice` returns HTTP `503` (`not_configured`) without sending, and `/api/config` reports `emailConfigured: false` so the UI hides **Email now**.

### Input Validation (`zod`)

All schemas in `src/types/schemas.ts` use `.strict()` to reject unknown fields. Key limits enforced on both backup imports and API requests:

| Field / Resource | Constraint |
| --- | --- |
| Stored documents (`documentsSchema`) | Max `500` items |
| Stored clients (`clientsSchema`) | Max `2,000` items |
| Line items per invoice | Max `120` items |
| History entries per invoice | Max `80` items |
| Line description / address | Max `400` chars |
| Notes / terms | Max `1,200` chars each |
| Quantity | Finite number, `0` to `1,000,000` |
| Unit rate (`ratePaise`) | Integer, `0` to `100,000,000,000` |
| Discount / tax percent | Finite number, `0` to `100` |
| GSTIN (when provided) | 15-character uppercase Indian GSTIN regex |
| Hex accent colour | Strict `#RRGGBB` format |
| Email `To` / `CC` | Valid email (max `254` chars); `CC` must differ from `To` (case-insensitive) |
| Email `subject` | `1` to `200` chars |
| Email `message` | Max `3,000` chars |
| `turnstileToken` | `1` to `2,048` chars |
| Data-URL images (`dataImage`) | Max `1,600,000` base64 chars (~1.2 MB binary); MIME allowlist |

### Email Safety & Anti-Spoofing

- **Fixed sender (`From`):** Always `Business name <MAIL_FROM_ADDRESS>`. Control characters (`\r`, `\n`), quotes, and angle brackets are stripped from the display name and truncated to 80 characters to mitigate email header injection.
- **`Reply-To`:** Set from the validated business email on the invoice.
- **One recipient + optional single CC:** Bulk sending is not permitted in the schema.
- **Server-built content:** React Email HTML and plain-text bodies are rendered on the server from validated invoice fields.
- **Inline CID image safety:** Logo and payment QR images are attached as inline CID attachments rather than data URLs. Only `image/png`, `image/jpeg`, `image/jpg`, `image/webp`, and `image/gif` are accepted; **`image/svg+xml` is skipped** to prevent script-bearing SVG payloads.
- **Safe attachment filename:** Both the email text/HTML and attachment header use the shared `pdfFileName` helper (`src/lib/pdfFileName.ts`).

### PDF & Headless Chromium Isolation

- **No arbitrary URL fetching:** Chromium renders only Deskmark-generated HTML with bundled local fonts inlined as base64 data. It never navigates to user-provided URLs.
- **Output cap:** Generated PDFs exceeding **4 MB** (`MAX_PDF_BYTES`) are rejected with HTTP `413`.
- **Upload cap:** Client-side `readImageFile` (`src/lib/imageFile.ts`) enforces PNG/JPG/WebP/GIF and a **1.2 MB** cap before creating a data URL.

### Turnstile Verification

- `/api/send-invoice` verifies the Turnstile token via `https://challenges.cloudflare.com/turnstile/v0/siteverify` before rendering the PDF or sending mail.
- Requests use `cache: 'no-store'` and `AbortSignal.timeout(8000)` (8-second timeout).
- **Fail-closed:** missing secret, HTTP errors, network errors, timeouts, or `success !== true` all return `false` and reject the send with HTTP `403`.

### Rate Limiting

`MemoryRateLimiter` (`src/lib/rateLimit.ts`) enforces sliding-window and daily caps per warm serverless instance:

| Route | Window | Max / IP / Window | Daily Cap | `Retry-After` on `429` |
| --- | --- | --- | --- | --- |
| `POST /api/pdf` | 10 minutes | 30 requests | 2,000 requests | Yes |
| `POST /api/send-invoice` | 10 minutes | 8 requests | 200 requests | Yes (window limit) |

- Client IP is read from the first entry of `x-forwarded-for`, falling back to `x-real-ip` or `'unknown'` (`src/lib/http.ts`).
- Stale IP keys outside the active window are pruned once tracked keys reach `5,000` to prevent unbounded memory growth.
- Because serverless instances do not share memory, in-memory limits are best effort; use a shared store (e.g., Redis / Upstash) for strict global enforcement.

### HTTP Security Headers & CSP

Configured globally for `/:path*` in `next.config.ts` (`poweredByHeader: false`):

| Header | Value |
| --- | --- |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `X-Frame-Options` | `DENY` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` |
| `Content-Security-Policy` | `default-src 'self'`; `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com` (plus `'unsafe-eval'` in dev only); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob:`; `font-src 'self' data:`; `connect-src 'self' https://challenges.cloudflare.com`; `frame-src https://challenges.cloudflare.com`; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`; `object-src 'none'` |

API responses from `jsonResponse` (`src/lib/http.ts`) and PDF downloads also set `Cache-Control: no-store`.

---

## Operational Checklists

### For end users

- Lock your device and browser profile when storing private invoices locally.
- Store exported JSON backups in a secure location — backup files are unencrypted and contain business and client data.
- Do not share one browser profile across multiple people's private invoices.
- Only upload QR images and logos from sources you trust.

### For self-hosters & deployers

- Keep `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`, and `MAIL_FROM_ADDRESS` exclusively in server environment variables.
- Verify your Resend sending domain with **SPF and DKIM** before sending to external recipients.
- Restrict your Cloudflare Turnstile widget to your production domain(s).
- Set `NEXT_PUBLIC_SITE_URL` accurately for canonical metadata, `robots.txt`, and `sitemap.xml`.
- Run a fresh dependency audit before each production release (for example, `npm audit`).
- Consider placing a shared rate limiter or WAF in front of `/api/pdf` and `/api/send-invoice` for high-traffic public deployments.

### For contributors

- Validate every new API request body with a `.strict()` zod schema in `src/types/schemas.ts`.
- Never log PII, email addresses, message text, or invoice payloads in server routes.
- Never allow raw SVG uploads into email attachments or unvalidated URLs into Chromium.
- Run `npm run check` (`typecheck`, `lint`, and `test`) before opening a pull request.
- Record security-relevant changes in both `problems and updates/problems.md` and `problems and updates/updates.md`.

---

## Known Risks & Accepted Limitations

| Area | Limitation | Mitigation |
| --- | --- | --- |
| Access control | No authentication or multi-user isolation | Each visitor only sees their own browser `localStorage`; add auth before treating a deployment as a shared workspace |
| Rate limiting | In-memory limiter is per warm serverless instance | Prunes stale keys; combine with WAF / Redis for strict global quotas |
| IP spoofing | `clientIp()` trusts `x-forwarded-for` / `x-real-ip` | Deploy behind a trusted reverse proxy (such as Vercel) that sanitizes forwarding headers |
| CSP script policy | Uses `'unsafe-inline'` for scripts/styles required by Next.js | Nonce-based CSP can be evaluated if stricter policy is required |
| Chromium resources | Serverless PDF rendering requires adequate memory/timeout | Low-limit plans return HTTP `500` safely while editing and browser print remain available |
| Dependencies | Advisories evolve over time | Run periodic audits and keep dependencies updated via CI |

---

## Maintainer Response Process

1. **Acknowledge:** Confirm receipt of the private report request and establish a private channel.
2. **Triage:** Verify the affected commit, component, and impact severity.
3. **Remediate:** Develop and test a fix (adding regression tests where practical).
4. **Communicate:** Document confirmed fixes and any user actions in `problems and updates/problems.md` and `problems and updates/updates.md`.

There is no formal service-level agreement (SLA).
