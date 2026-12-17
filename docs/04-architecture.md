# 04 — Architecture

## Repository layout

```text
open.fifa.world.cup/
├── packages/
│   ├── landing/            # Next.js 16 static export → GitHub Pages
│   │   └── src/
│   │       ├── app/        # routes: / + /simulation (tabbed app)
│   │       │   └── simulation/
│   │       │       ├── _lib/         # framework-free engine + store
│   │       │       └── _components/  # bracket, cards, panels, nav
│   │       ├── components/molecules/ # marketing-site components
│   │       ├── data/rankings.json    # committed ranking snapshot
│   │       └── lib/seo.ts
│   └── data/               # Python pipeline (stdlib only)
│       ├── query.py        # rankings → CSV/JSON
│       └── scrape.py       # full FIFA API scrape → out/scrape/
├── assets/                 # branding SVG/PNG pipeline
├── docs/                   # this series
└── .github/workflows/ci.yaml
```

## Layering rules

```text
UI (_components/SimulationApp + tab views)
  ↓ holds tournament in React state, calls pure functions
Engine (_lib/engine.ts, statistics.ts, random.ts; bracket.ts helpers)
  ↓ reads
Data (_lib/rankings.ts, _lib/types.ts)
  ↓ persists via
IndexedDB (_lib/persistence.ts) / export (_lib/export.ts)
```

- **Engine is React-free**: every function takes/returns plain `Tournament` objects; components never mutate state directly.
- **Immutability**: `simulateMatch`/`simulateRound` return a new tournament via `structuredClone`; `SimulationApp` swaps state and persists via `saveTournament`.
- **Module-level association registry**: `registerAssociations` / `initializeTournament` bind `ASSOCIATIONS` into the engine once per session (needed because `simulateMatch` resolves ratings from the static dataset).

## Determinism model

- `TournamentConfiguration.randomSeed` seeds the tournament id hash.
- Each match simulates with `createRng(`${randomSeed}:${matchId}`)` — per-match seeds make results stable regardless of simulation order.
- `structuredClone` + snapshot-per-round enables exact undo.

## State lifecycle

`SCHEDULED` → `IN_PROGRESS` → `COMPLETED`; matches cycle `SCHEDULED`/`POSTPONED`/`COMPLETED`. `refreshTournamentStatus` derives the active round from participant/complete flags rather than a counter, so partial simulation and postponement stay consistent.

## Deployment

Static export under `basePath: /open.fifa.world.cup` (production only). `/simulation` is a client component that hydrates tournament state from IndexedDB after mount — no server, no API routes, fully static-safe.
