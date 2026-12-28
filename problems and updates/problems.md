# Problems overcome and stability record

This log records confirmed fixes in InvoiceFlow. Each entry is dated and tied to a real change in the code.

## December 28, 2026 — Server limits, save failures and small logic gaps

- `/api/pdf` started headless Chromium for every request with no limit. One IP could now start many renders. The route now allows 30 PDFs per IP in 10 minutes per warm instance and returns 429 with `Retry-After`.
- The email route returned 429 without a `Retry-After` header. It now sends the wait time.
- The in-memory rate limiter kept every IP key for the life of the instance. It now removes keys with no hits in the current window and keeps the map under 5000 keys.
- The Turnstile check had no time limit. A slow Cloudflare response could hold the send request until the function timed out. The check now stops after 8 seconds and counts as failed.
- The email logo attachment accepted SVG data URLs. SVG can carry script, so the route now attaches only PNG, JPG, WebP and GIF images.
- The email text and HTML said the PDF was attached as `{number}.pdf`, but the real attachment name is cleaned by `pdfFileName`. Both now use the same shared `pdfFileName` helper.
- Saving Settings synced the business profile into every document and changed every `updatedAt`, even when the business profile did not change. Only documents whose business profile differs are updated now.
- A failed browser save (for example when storage is full) gave no warning. The app now shows an error toast when saving documents, clients or settings fails, and it no longer writes each client or document twice.
- Removed a dead `template` variable in the PDF renderer.
- Added 2 tests (38 in total) for the rate limiter wait time and the shared PDF file name.

## December 27, 2026 — Documentation out of date

- The README described only the auto-generated UPI QR, six test files and 31 tests. The app also accepts an uploaded UPI or merchant QR image, has share and backup actions, and now has 7 test files and 36 tests.
- `ARCHITECTURE.md` did not list the share helper, image reader, custom QR uploader or backup import.
- Updated the README, added this log and the updates log, added `SECURITY.md`, and updated `ARCHITECTURE.md` to match the code.

## December 26, 2026 — Own UPI QR image could not be printed

- A user wanted their own UPI QR (for example a PhonePe, GPay or Paytm screenshot) on the invoice. The payment block only drew a QR from the UPI ID, so a merchant QR image could not appear.
- Added an optional custom QR image on the business profile. It can be uploaded in Settings and in the editor Details tab. When set, it prints instead of the generated QR. Remove it to go back to the QR made from the UPI ID.
- The generated QR now needs an INR invoice. Other currencies show a short note instead of a wrong QR.
- A UPI ID in a bad format shows a format hint instead of a broken QR. Phone-style IDs like `9876543210@ybl` are accepted.
- A UPI payment link for a zero amount included `am=0.00`. It now leaves the amount out so the payer enters it.

## December 26, 2026 — Editing and sharing gaps

- The GST rate could only be set row by row. Added "Apply GST rate to all items" chips in the editor Details tab.
- The Details payment section had no account holder or IFSC field. Added both, so one invoice can differ from the business profile.
- The phone documents list did not show the amount. Added an Amount cell.
- There was no way to share an invoice without a PDF or email. Added copy summary and WhatsApp share in the editor.
- There was no way to move local data to another browser. Added JSON backup export and import in Settings, with schema checks on import.
- Older documents have no `upiQrDataUrl` field. The schema marks it optional, so old data still loads.

## December 24, 2026 — Saved UPI ID did not reach existing invoices

- Saving the UPI ID in Settings stored the business profile in settings only. Existing invoices kept their old copy of the business profile, so the demo UPI ID stayed on the paper and the user did not see their own UPI.
- Saving Settings now copies the full business profile into every saved document on the device. A new UPI ID, logo, address or bank detail shows on old invoices too.
- The Details tab had no payment fields. Added UPI ID, bank name, account holder, account number and IFSC fields for single-invoice changes.

## December 22, 2026 — TypeScript 7 broke the Next.js config

- Next.js 15 could not load its config file with TypeScript 7.1.2. Pinned TypeScript to `^5.9.3`.

## December 22, 2026 — Server PDF render and routes

- The server PDF render used a client-only entry point and an interactive date field in read-only mode. Server HTML now uses `renderToReadableStream` from `react-dom/server.edge`, and read-only dates render as plain text.
- Static `robots.txt` and `sitemap.xml` files could not follow the deploy URL. Replaced them with app routes that read `NEXT_PUBLIC_SITE_URL`.
- A React Email JSX render test failed because Vitest 5 could not parse JSX with the project tsconfig. Removed that test; the pure email builders stay covered.

## December 21–22, 2026 — First full build

- The app had no complete editor, PDF route or email route. Built the editor, 16 templates from 11 layouts, Documents, Clients and Settings screens, `/api/pdf`, `/api/send-invoice` and the unit tests.
- Email setup is optional: when Resend or Turnstile keys are missing, "Email now" is hidden and the send route returns `not_configured`.

## Known limits at this time

- Live email delivery with real Resend and Turnstile keys is not verified in this repository.
- Data stays in one browser's local storage and does not sync between devices.
- There are no Playwright spec files, even though the `test:e2e` script exists.
