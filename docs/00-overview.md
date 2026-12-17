# 00 — Overview

## Vision

`open.fifa.world.cup` answers a question no real tournament can: **what happens when every FIFA member association enters the same knockout draw?** The simulator freezes the official FIFA/Coca-Cola Men's World Ranking, runs 166 lower-ranked teams through regional preliminaries, seeds the 128 qualifiers tennis-style, and plays all 210 matches with a deterministic, configurable football model.

It is a standalone application — it never calls the FIFA API at runtime. All 211 associations ship as bundled data; updated rankings can be re-imported by regenerating the data module.

## Two products, one repo

| Product | Location | Purpose |
| --- | --- | --- |
| Simulator | `packages/landing` | Interactive tournament app (Next.js static export) |
| Data pipeline | `packages/data` | FIFA API scrapers → CSV/JSON datasets |

The landing page (`/`) markets the simulator; `/simulation` is a hub linking to two modes — `/simulation/seed`, the interactive app (six hash-addressable tabs: dashboard, bracket, preliminary, teams, matches, statistics), and `/simulation/monte-carlo`, which runs thousands of full tournaments and aggregates championship odds.

## Competition format (summary)

| Stage          | Month   | Teams | Fixtures |
| -------------- | ------- | ----- | -------- |
| Preliminary    | Sep Y   | 166   | 83       |
| Round of 128   | Oct Y   | 128   | 64       |
| Round of 64    | Nov Y   | 64    | 32       |
| Round of 32    | Dec Y   | 32    | 16       |
| Winter break   | Jan Y+1 | —     | —        |
| Round of 16    | Feb Y+1 | 16    | 8        |
| Quarter-finals | Mar Y+1 | 8     | 4        |
| Semi-finals    | Apr Y+1 | 4     | 2        |
| Final          | May Y+1 | 2     | 1        |

Total: **210 matches**, one champion, 210 eliminated associations.

## Non-goals

- No live FIFA API dependency at runtime.
- No player-level simulation (squads are out of scope; teams carry aggregate ratings derived from ranking + points).
- No real-world scheduling — dates are synthetic but deterministic.
- No backend; all state is client-side (IndexedDB + JSON/CSV export).
