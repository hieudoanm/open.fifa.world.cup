# 04 — Architecture

## Repository layout

```text
open.fifa.world.cup/
├── packages/
│   ├── landing/            # Next.js 16 static export → GitHub Pages
│   │   └── src/
│   │       ├── app/        # routes: / + /simulation hub
│   │       │   └── simulation/
│   │       │       ├── seed/         # tabbed simulator app
│   │       │       ├── monte-carlo/  # batch simulation runner
│   │       │       └── _components/  # views, cards, panels
│   │       ├── components/molecules/ # marketing-site components
│   │       ├── data/rankings.json    # committed ranking snapshot
│   │       └── lib/                 # seo, blog, download, persistence
│   └── simulation/         # @open.fifa.world.cup/simulation — framework-free engine
│       └── src/            # types, rankings, engine, bracket, statistics, export
│   └── data/               # Python pipeline (stdlib only)
│       ├── query.py        # rankings → CSV/JSON
│       └── scrape.py       # full FIFA API scrape → out/scrape/
├── assets/                 # branding SVG/PNG pipeline
├── docs/                   # this series
└── .github/workflows/ci.yaml
```

## Layering rules

```text
UI (landing/src/app/simulation/_components — SimulationApp + tab views)
  ↓ holds tournament in React state, calls pure functions
Engine (@open.fifa.world.cup/simulation: engine.ts, statistics.ts, random.ts, bracket.ts)
  ↓ reads
Data (packages/simulation/src/rankings.ts + types.ts)
  ↓ persists via
IndexedDB (landing/src/lib/persistence.ts) / export (simulation/src/export.ts)
```

- **Engine is React-free**: every function takes/returns plain `Tournament` objects; components never mutate state directly.
- **Immutability**: `simulateMatch`/`simulateRound` return a new tournament via `structuredClone`; `SimulationApp` swaps state and persists via `saveTournament`.
- **Explicit dataset**: engine functions take `associations` as an argument (`simulateMatch(state, id, ASSOCIATIONS)`); `ASSOCIATIONS` is exported from `@open.fifa.world.cup/simulation` alongside `RANKING_SOURCE`/`RANKING_SNAPSHOT_DATE`.

## Determinism model

- `TournamentConfiguration.randomSeed` seeds the tournament id hash.
- Each match simulates with `createRng(`${randomSeed}:${matchId}`)` — per-match seeds make results stable regardless of simulation order.
- `structuredClone` + snapshot-per-round enables exact undo.

## State lifecycle

`SCHEDULED` → `IN_PROGRESS` → `COMPLETED`; matches cycle `SCHEDULED`/`POSTPONED`/`COMPLETED`. `refreshTournamentStatus` derives the active round from participant/complete flags rather than a counter, so partial simulation and postponement stay consistent.

## Deployment

Static export under `basePath: /open.fifa.world.cup` (production only). `/simulation` is a hub; `/simulation/seed` is the client-component app that hydrates tournament state from IndexedDB after mount, and `/simulation/monte-carlo` runs batch simulations — no server, no API routes, fully static-safe.
