# Demo Co. — Senior Frontend SvelteKit Take-Home

Production-shaped public marketing/blog surface plus an authenticated campaign dashboard, built with **SvelteKit + Svelte 5 runes + TypeScript + Tailwind**.

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) (redirects to `/en`).

```bash
npm run check
npm run test:unit -- --run
npm run build && npm run preview
npm run test:e2e
```

### Demo credentials

Password for all accounts: `demo1234`

| Email              | Role   | Notes                        |
| ------------------ | ------ | ---------------------------- |
| `admin@demo.test`  | admin  | Full access                  |
| `editor@demo.test` | editor | Can edit campaign status     |
| `viewer@demo.test` | viewer | Read-only (403 on mutations) |

Set `SESSION_SECRET` in production (see `.env.example`).

## Architecture

### Rendering & runtime

| Route                                   | Rendering       | Runtime    | Why                                     |
| --------------------------------------- | --------------- | ---------- | --------------------------------------- |
| `/[lang]` home, blog index              | SSR             | Edge       | Live session in shared header (Logout)  |
| `/[lang]/blog/[slug]`                   | SSR             | Edge       | Markdown via `marked` + Edge-safe `xss` |
| `/[lang]/search`                        | SSR             | Edge       | Query-driven; URL is source of truth    |
| `/[lang]/login`, `/[lang]/dashboard/**` | SSR             | Node.js 22 | Cookie session + mutable item store     |
| `/api/og/[slug]`                        | Prerendered PNG | Node.js 22 | Satori + sharp at build time            |
| `/api/beacon`                           | SSR             | Node.js 22 | RUM / error sink                        |

“ISR” in this codebase maps to **Edge SSR for marketing pages** (so auth chrome is request-aware) plus `invalidateAll()` after dashboard writes (no Next-style revalidation API).

### Blog pagination

Page-based pagination (6 posts/page). With only 20 posts, infinite scroll adds client JS without UX value; page links stay shareable and crawlable.

### Data layer

- Zod schemas in `src/lib/schemas` validate mocks on load.
- Campaign table filter/sort/pagination runs **server-side** in `src/lib/server/items/query.ts`.
- Status edits use a form action with optimistic UI + rollback on real failures; items live in an in-memory store (resets on cold start).

### Design system

Semantic CSS variables (`--surface`, `--accent`, …) with light/dark themes. Primitives under `src/lib/components/ui`. Custom accessible **Combobox** (listbox pattern) used for status editing.

### Observability

`web-vitals` (sampled) and client errors post to `/api/beacon`. Production error monitoring uses `@sentry/sveltekit` (`PUBLIC_SENTRY_DSN`).

Public routes stay on **Vercel Edge**. `@sentry/sveltekit` cannot appear in Edge bundles (Vercel deploy rejects it), so:

- `sentrySvelteKit({ autoInstrument: false })` — avoids wrapping every `load` with Sentry
- server Sentry is initialized only from Node routes via `ensureServerSentry()`
- client Sentry runs from `hooks.client.ts` (exposed on `window` for app reporters)

Set `PUBLIC_SENTRY_DSN` (and optionally `SENTRY_AUTH_TOKEN` for source maps) in Vercel env.

## CI

GitHub Actions runs: lint → typecheck → unit → build → Playwright (incl. axe) → Lighthouse CI → size-limit.

Lighthouse CI uses mobile throttling (3 runs). Performance / Accessibility / Best Practices / SEO must be ≥ 0.95; CLS ≤ 0.1. LCP ≤ 2s on home + blog; dashboard items uses ≤ 2.5s under the same lab profile (streamed table + auth chrome). Client Sentry loads after `load` + idle; fonts are self-hosted (`font-display: optional`); marketing routes set `csr = false`.

## Conscious cuts

- No service worker / offline shell
- No View Transitions API
- No image CDN / AVIF pipeline (covers use solid colors from mocks)
- No server-side Sentry on Edge routes (SDK unsupported; Node dashboard keeps full Sentry)
- No Sentry Session Replay (keeps first-party bundle budgets sane; errors still captured)
- Sentry browser SDK is dynamically imported after window `load` / idle (not in the initial entry chunk)
- OG images prerender English titles only (avoids prerender `searchParams` limits)

## Deploy

Configured for **Vercel** via `@sveltejs/adapter-vercel`.

```bash
npx vercel
```

Live URL: [https://co-web-dun.vercel.app](https://co-web-dun.vercel.app) (Vercel production).

## Time spent

Approximately one focused implementation pass covering scaffold through CI-ready app (estimate ~10–14 hours equivalent of senior take-home scope).
