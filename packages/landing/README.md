# @open.fifa.world.cup/landing

The web app for the FIFA Open World Cup Simulator — a Next.js 16 static export
deployed to GitHub Pages at `https://hieudoanm.github.io/open.fifa.world.cup/`
(`basePath: /open.fifa.world.cup` in production only).

## Routes

| Route                     | What it is                                                                                                                                                                                           |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                       | Marketing home — hero, simulator cards, format, features, CTA                                                                                                                                        |
| `/simulation`             | Hub — two cards linking to the modes below                                                                                                                                                           |
| `/simulation/seed`        | The seeded simulator (`SimulationApp`): six hash-addressable tabs (dashboard, bracket, preliminary, teams, matches, statistics), deterministic per-seed runs, IndexedDB persistence, JSON/CSV export |
| `/simulation/monte-carlo` | Batch runner — plays N full tournaments (default 10,000) with configurable realism/upsets/home-advantage and reports championship odds, confederation titles, and seed survival                      |
| `/blog`, `/blog/[slug]`   | Markdown blog (`blog/` directory, build-time rendered via `src/lib/blog.ts`)                                                                                                                         |

## Source layout

```text
src/
├── app/                  # routes (see table above)
├── components/
│   ├── landing/          # marketing-site components (hero, navbar, CTA, …)
│   └── simulation/       # simulator UI (SimulationApp, tab views, MatchCard, MonteCarloView, …)
├── data/rankings.json    # committed ranking snapshot (source for the engine dataset)
└── lib/                  # seo.ts, blog.ts, download.ts, persistence.ts (IndexedDB)
```

The simulation engine is **not** here — it lives in `packages/simulation`
(`@open.fifa.world.cup/simulation`, imported as a workspace dependency).

## Commands

```bash
pnpm dev                  # next dev (predev builds the simulation package first)
pnpm build                # static export → out/
pnpm typecheck            # tsc --noEmit
pnpm lint                 # eslint
pnpm test                 # vitest run
pnpm test:coverage        # vitest --coverage
pnpm test:e2e             # playwright (chromium, dev-server webServer)
pnpm e2e:screenshots      # serve out/ and capture 16:9 PNGs → screenshots/
```

Note: `predev`/`prebuild`/`pretypecheck`/`pretest` hooks rebuild
`@open.fifa.world.cup/simulation` first — the app imports its `dist/` output, so
a fresh checkout needs that build before typecheck or tests pass.

## Conventions

- Server components by default; simulator views are client components under
  `src/components/simulation/`.
- Tabs deep-link via URL hash (`/simulation/seed#bracket`); tab ids are stable.
- Icons are passed to `Navbar` as string keys (`NavIcon`), not component
  references — React components can't cross the server→client boundary.
- Blog posts are markdown + YAML-ish frontmatter in `blog/`; `src/lib/blog.ts`
  renders them at build time (marked + highlight.js).
- e2e screenshots land in `screenshots/` (committed); Playwright `test-results/`
  and `playwright-report/` are gitignored.

See the repo-root `AGENTS.md` and `docs/` for the full technical reference.
