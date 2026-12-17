# 11 — Deployment

## GitHub Pages

- `packages/landing/next.config.ts` sets `output: "export"` and `basePath: "/open.fifa.world.cup"` **in production only** (`NODE_ENV=production`), so `pnpm dev` serves clean URLs locally.
- CI (`.github/workflows/ci.yaml`) runs install → lint → typecheck → `test:coverage` → `pnpm build` → uploads `packages/landing/out` as a Pages artifact and deploys on `master`.
- Live URL: `https://hieudoanm.github.io/open.fifa.world.cup/` with the simulator under `/open.fifa.world.cup/simulation*`.

## Static-export constraints

- No server routes, no `next/image` remote optimization assumptions — flags load directly from the FIFA CDN via `<img>`.
- `/simulation/seed` is a client component; IndexedDB is unavailable during prerender, so tournament hydration is deferred to a mount effect.
- `sitemap.ts` lists `/`, `/simulation`, `/simulation/seed`, `/simulation/monte-carlo`, `/blog`, and each post; `robots.ts` allows all.

## Environment

- Node 26 (`.nvmrc`/`.node-version`), pnpm 12.29.0.
- `BASE_PATH` in `src/lib/seo.ts` mirrors `next.config.ts` for canonical URLs, OG tags, and manifest links.
- No secrets or env vars required.

## Release flow

Commits to `master` → CI → Pages deploy. Husky + lint-staged + commitlint enforce formatting and Conventional Commits locally.
