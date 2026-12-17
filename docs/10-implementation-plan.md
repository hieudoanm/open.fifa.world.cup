# 10 — Implementation plan

## Phase 1 — Competition engine ✅

- [x] `types.ts` domain model
- [x] `rankings.ts` — 211 associations from FIFA API
- [x] `engine.ts` — `createTournament`, `allocatePreliminary`, `seededPositions`, `populateMainBracket`, `simulateMatch`, `simulateRound`, `simulateWholeTournament`, `resetRound`, `resetTournament`, `postponeMatch`, `validateTournament`
- [x] `random.ts` — seeded RNG + Poisson

## Phase 2 — Simulation engine ✅

- [x] `ratingsFor` — rank/points → attack/defense/keeper
- [x] `simulateFootballMatch` — Poisson xG, home advantage, form, extra time, penalty shootouts
- [x] `statistics.ts` — upsets, goals, confederation wins, seed survival
- [x] `export.ts` — JSON/CSV

## Phase 3 — Bracket interface ✅ (initial)

- [x] `bracket.ts` geometry + quarter windows
- [x] `BracketView` — columns, SVG connectors, quarter tabs, search, confederation filter
- [x] `MatchCard`, `TeamName`/`Flag`, `TeamDetailPanel`
- [x] Match-by-match reveal animation with speed control (`Controls`)
- [x] Seed/confederation filters on the bracket

## Phase 4 — Application ✅ (initial)

- [x] Dashboard tab (`overview`)
- [x] Bracket tab (`#bracket`)
- [x] Preliminary tab (`#preliminary`)
- [x] Teams tab (`#teams`)
- [x] Match centre tab (`#matches`)
- [x] Statistics tab (`#statistics`)
- [x] Settings panel UI (realism/upset/home/form/ET/pens in `Controls`)
- [ ] Match detail page route (currently expandable rows)

## Phase 5 — Persistence & polish

- [x] IndexedDB persistence (`persistence.ts` + hydration in `SimulationApp`)
- [x] JSON/CSV export buttons
- [x] Round undo via snapshots
- [ ] Tournament replay (step backward through matches)
- [ ] Playwright e2e suite
- [ ] Scenario tests from §11
- [ ] Dark theme (`fifa-dark`) — currently light-only

## Data pipeline (parallel track)

- [x] `query.py` — rankings CSV/JSON + landing data copy
- [x] `scrape.py` — full WC2026 dataset (matches, details, events, teams, stadiums, countries, confederations, rankings)
- [ ] Publish versioned dataset releases
- [ ] Regenerate `rankings.ts` from a newer schedule when needed
