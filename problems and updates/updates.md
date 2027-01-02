# Deskmark Updates

This file lists the major features and improvements added to Deskmark (formerly InvoiceFlow). The matching problems are in [problems.md](problems.md).

## January 2, 2027 — Documentation overhaul and Deskmark rename

- Renamed all documentation references from InvoiceFlow to **Deskmark** across `README.md`, `ARCHITECTURE.md`, `DESIGN_PLAN.md`, `SECURITY.md`, `.env.example`, and the problems/updates logs.
- Improved `README.md` with a scripts/CI table, updated latest-update summary, clearer compatibility note for existing `invoiceflow:v1:` `localStorage` keys, and accurate route/rate-limit documentation.
- Updated and expanded `SECURITY.md` with exact rate limits table, HTTP security headers and CSP breakdown, safe sender/image/PDF controls, and a user/deployer security checklist.
- Updated `ARCHITECTURE.md` to reflect `updateSettings` diffing, storage error toasts, rate limiting, Turnstile timeout, SVG skip, and GitHub Actions CI.
- Upgraded `SECURITY.md` into a full security policy with a trust-boundary diagram, safe harbor, in/out-of-scope rules, exact `zod` input constraints, email/PDF isolation controls, rate limits, CSP/headers table, and checklists for end users, deployers, and contributors.
- Added `CONTRIBUTING.md` covering setup, layer rules, checks, documentation/log requirements, and a PR checklist.
- Added an API reference table, 16-template gallery table, and troubleshooting FAQ to `README.md`, plus a layer-dependency diagram and API contracts section to `ARCHITECTURE.md`.

## January 1, 2027 — Code quality and repository hygiene

- Added `eslint.config.mjs` (ESLint 9 flat config for `next/core-web-vitals` and `next/typescript`), `.editorconfig`, and `.github/workflows/ci.yml` to run typecheck, lint, unit tests, and build on `main` pushes and pull requests.
- Fixed the `og` script in `package.json` to run `scripts/make-brand-assets.mjs`, and added `typecheck` and `check` scripts.
- Simplified `src/app/api/send-invoice/route.ts` (static `computeTotals` import), `src/app/api/pdf/route.ts` (merged imports), and `src/features/email/buildEmail.ts` (removed redundant ternary).
- Removed redundant pagination work in `src/features/pdf/buildPdfHtml.ts` and avoided double `JSON.parse` on invalid storage reads in `src/lib/storage.ts`.
- Cleaned up `src/features/app/AppProvider.tsx` (`updateSettings` single-pass sync, unused import and alias removal).
- Removed dead code in `src/lib/pagination.ts`, `src/features/email/buildEmail.test.ts`, `src/types/schemas.ts`, `src/features/templates/registry.ts`, and `scripts/make-brand-assets.mjs`.

## December 28, 2026 — Non-UI improvements

- `/api/pdf` now limits renders to 30 per IP in 10 minutes per warm instance and returns 429 with `Retry-After`.
- `/api/send-invoice` returns `Retry-After` on a 429 response. The shared rate limiter now removes stale IP keys.
- The Turnstile check now stops after 8 seconds.
- Email logo attachments now accept only PNG, JPG, WebP and GIF. SVG data URLs are skipped.
- The email subject text and the attachment now use the same PDF file name.
- Saving Settings updates only documents whose business profile changed, so other documents keep their edit time.
- A failed browser save now shows an error toast. Client and document saves now write once.
- Moved the rate limiter to `src/lib/rateLimit.ts` and the PDF file name to `src/lib/pdfFileName.ts`.
- Added 2 unit tests, for 38 tests in 7 files. Updated the README and `ARCHITECTURE.md` to match.

## December 27, 2026 — Documentation accuracy pass

- The README now describes the custom UPI QR image, copy summary and WhatsApp share, backup export and import, GST rate chips, and the phone document amount cell.
- The test summary now reads 7 test files and 36 tests.
- Added Mermaid diagrams to the README for the system architecture, the paper to PDF or email flow, the UPI QR choice and the screen map.
- Added `problems and updates/problems.md`, `problems and updates/updates.md` and `SECURITY.md`.
- Updated `ARCHITECTURE.md` to list the new files and the new data flow.
- Added a maintainer note at the top of the README: every AI-assisted change updates both logs.

## December 26, 2026 — Custom UPI QR image

- Settings → Payment details and Editor → Details → Payment and UPI now accept a custom UPI or merchant QR image.
- Accepted files are PNG, JPG, WebP or GIF up to 1.2 MB. The image is read in the browser and saved with the business profile.
- When an image is set, it prints on the invoice instead of the generated QR. You can replace or remove it at any time.
- Settings shows a live preview of the generated QR when no custom image is set.
- The generated QR is for INR invoices and valid UPI IDs only. Other cases show a short message on the paper.
- UPI payment links leave out the amount when the amount due is zero.

## December 26, 2026 — Share, backup and editor improvements

- Editor toolbar: copy a plain-text invoice summary, open a WhatsApp share link, and print. The WhatsApp link uses the client phone number when it has at least 10 digits.
- Editor Details tab: added Account holder and IFSC fields.
- Editor Details tab: added GST rate chips to set one rate on all items and clear GST from all items.
- Settings: export all documents, clients and settings to a JSON backup file, and import it back. The file is validated with the app's zod schemas.
- Documents: the phone card layout now shows the amount due or paid total.

## December 24, 2026 — UPI ID reaches every invoice

- Saving Settings now writes the business profile into every saved document on the device.
- Editor Details tab: added UPI ID, bank name, account holder, account number and IFSC fields for one invoice.

## December 22, 2026 — PDF and build fixes

- Server PDF HTML now uses `renderToReadableStream` from `react-dom/server.edge`.
- Read-only date fields render as plain text in the PDF.
- Pinned TypeScript to `^5.9.3` so Next.js 15 can load its config.
- Added app routes for `robots.txt` and `sitemap.xml`.
- Renamed the Vitest config to `vitest.config.mts` and removed an unsupported JSX option.

## December 21–22, 2026 — First release of the app

- Built the paper editor with 16 templates from 11 layouts, live totals and GST split, pagination, undo and redo, and autosave.
- Added the Documents, Clients and Settings screens, dark theme, print styles and responsive layouts.
- Added `/api/pdf` with headless Chromium, and `/api/send-invoice` with React Email, Resend, Turnstile, a rate limit, inline logo and QR images, and a PDF attachment.
- Added unit tests for totals, pagination, document actions, UPI links, email builders and the template registry.
- Added README, `ARCHITECTURE.md`, `DESIGN_PLAN.md`, `.env.example` and the brand assets.
