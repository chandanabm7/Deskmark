# Contributing to Deskmark

Thank you for contributing to **Deskmark**. Keep changes small, well-typed, and consistent with the existing architecture.

## Getting Started

1. Ensure **Node.js 20.9+** is installed (pinned in `package.json`).
2. Install dependencies and start the dev server:

```bash
bun install
bun run dev
```

Or with npm:

```bash
npm install
npm run dev
```

3. Copy `.env.example` to `.env.local` if you need to test email delivery or set a custom `CHROME_EXECUTABLE_PATH`. Editing, saving, and printing work without any environment variables.

## Project Structure Rules

Follow the layer boundaries documented in [ARCHITECTURE.md](ARCHITECTURE.md):

- **Pure logic (`src/lib/`):** No React or DOM imports (where possible). Add a Vitest unit test (`*.test.ts`) next to new logic.
- **Types & schemas (`src/types/`):** Keep TypeScript types and `.strict()` zod schemas in sync. Make new persisted fields optional when older `localStorage` data must still load.
- **Templates (`src/features/templates/`):** Register new presets in `registry.ts`. If adding a layout, register it in `InvoiceDocument.tsx` and `src/lib/pagination.ts`.
- **Storage (`src/lib/storage.ts`):** All `localStorage` reads/writes must go through this module. Do **not** rename existing `invoiceflow:v1:` keys without a migration path.
- **API routes (`src/app/api/`):** Validate bodies with zod, return responses via `jsonResponse` from `src/lib/http.ts`, enforce rate limits where appropriate, and never log PII or invoice content.

## Checks Before Opening a PR

Run the same checks enforced by GitHub Actions (`.github/workflows/ci.yml`):

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

You can also run the first three together with:

```bash
npm run check
```

## Documentation & Change Logs

Every code or documentation change should stay factual and dated. Per the maintainer note in `README.md`, **every AI-assisted code change must update both:**

- [problems and updates/problems.md](problems%20and%20updates/problems.md)
- [problems and updates/updates.md](problems%20and%20updates/updates.md)

## Security Contributions

Do **not** open public issues with exploit details or credentials. Follow [SECURITY.md](SECURITY.md) to request a private channel.

## Pull Request Checklist

- [ ] Changes are scoped to a single goal
- [ ] `typecheck`, `lint`, `test`, and `build` pass
- [ ] New pure logic includes unit tests
- [ ] Relevant docs (`README.md`, `ARCHITECTURE.md`, `SECURITY.md`) stay accurate
- [ ] Both `problems.md` and `updates.md` are updated when required
