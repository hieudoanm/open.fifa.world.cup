# AGENTS.md — open.fifa.world.cup

Technical reference for agents working in this repository. The README is the product pitch; this file explains how the repo is put together and how to work in it.

## What this is

A pnpm + Turborepo monorepo containing the FIFA Open World Cup Simulator: a framework-free TypeScript tournament engine (`packages/simulation`), a Next.js static-export site hosting the playable simulator, blog, and marketing page (`packages/landing`), and Python/uv FIFA API scrapers (`packages/data`).

## Structure

| Path | Contents |
| --- | --- |
| `packages/simulation` | `@open.fifa.world.cup/simulation` — engine, rankings snapshot, statistics, bracket geometry, serializers. Own `AGENTS.md` |
| `packages/landing` | `@open.fifa.world.cup/landing` — Next.js 16 static export → GitHub Pages (`/open.fifa.world.cup` basePath in production). Own `AGENTS.md` |
| `packages/data` | `open-fifa-world-cup-data` — uv project, `query.py`/`scrape.py` FIFA API scrapers → `out/scrape/`. Own `AGENTS.md`/`README.md` |
| `docs/` | Numbered spec series `00-overview` … `12-operations`, indexed by `docs/README.md` |
| `assets/` | Branding SVG sources + rasterisation/sync scripts; `packages/landing/public/` is generated output — never hand-edit |
| `screenshots/` | Playwright/screenshot-script PNG output (landing + simulator) |
| `.github/workflows/` | CI: typecheck/lint/test/build + GitHub Pages deploy on `master` |

## Commands

Run from the repo root unless noted (pnpm 12 + Node 26 + Turborepo):

```bash
pnpm install
pnpm dev            # turbo dev — Next.js dev server on :3000 (predev builds simulation pkg)
pnpm build          # turbo build — simulation dist/ + landing static export (out/)
pnpm typecheck      # tsc --noEmit per package
pnpm lint           # eslint per package
pnpm test           # vitest unit/component tests
pnpm test:coverage  # vitest with 80% coverage thresholds
pnpm format         # prettier --write
```

Landing-specific (`packages/landing`):

```bash
pnpm --filter @open.fifa.world.cup/landing test:e2e          # Playwright specs
pnpm --filter @open.fifa.world.cup/landing test:e2e:ui       # Playwright UI mode
pnpm --filter @open.fifa.world.cup/landing e2e:screenshots   # PNGs of out/ → screenshots/
```

Simulation-specific (`packages/simulation`): `build`, `typecheck`, `lint`, `test`, `test:coverage`, `format` — all pnpm scripts.

Data-specific (`packages/data`, uv-managed): `uv sync`, `uv run python query.py`, `uv run python scrape.py`. See `packages/data/README.md` and `AGENTS.md`.

## Conventions

- **pnpm workspace + Turborepo.** JS packages are scoped `@open.fifa.world.cup/*`; `packages/data` is a Python/uv project, not part of the pnpm workspace scripts.
- **The engine stays framework-free.** `packages/simulation` has no React/DOM deps; all UI and persistence (IndexedDB, JSON/CSV export) live in `packages/landing/src/app/simulation/_components` + `_lib`.
- **Simulator app shape.** Single route `/simulation` → `SimulationApp` with six hash-addressable tabs (`#overview|preliminary|bracket|teams|matches|statistics`).
- **Determinism is load-bearing.** Same `randomSeed` must reproduce the same tournament; per-match seeds derive from `createRng(\`${randomSeed}:${matchId}\`)`. Never add order-dependent or `Math.random()` behaviour to the engine.
- **Landing.** `output: "export"` must stay; `basePath`/`assetPrefix` are `/open.fifa.world.cup` in production only. DaisyUI `fifa-light` theme; monochrome design system, red for errors only; flat fully-rounded buttons.
- **Blog.** Markdown + frontmatter in `packages/landing/blog/`, rendered at build time by `src/lib/blog.ts` (marked + highlight.js); keep prose as single lines (no hard wraps).
- **Icons in nav.** `Navbar` is a client component — pass icon _keys_ (`NavIcon`), never component functions, across the server→client boundary.
- **Datasets.** Provenance (source + ingestion date) required; ship as versioned releases — never commit raw data dumps.
- **Branding.** Edit `assets/branding/svg/` only, then `svg-to-png.sh` + `sync-assets.sh`; `public/` is generated.
- **E2E.** Playwright specs live in `packages/landing/e2e/` (excluded from Vitest); screenshot output goes to `packages/landing/screenshots/`.

## Git & CI

- Conventional Commits enforced by commitlint; `.husky/pre-commit` runs lint-staged (prettier), `.husky/commit-msg` runs commitlint — installed by `pnpm install` (`prepare`).
- Renovate manages dependency updates (`renovate.json`).
- CI (`.github/workflows/ci.yaml`) runs install → typecheck → lint → test → build and deploys GitHub Pages from `master`.

## Validation

- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test` pass
- [ ] `pnpm build` succeeds (static `out/` export)
- [ ] `pnpm --filter @open.fifa.world.cup/landing test:e2e` passes when UI/routes change
- [ ] Docs (`docs/`, package `README`/`AGENTS`) updated when structure, commands, or behaviour change
