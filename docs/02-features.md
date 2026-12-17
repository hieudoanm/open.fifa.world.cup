# 02 — Features

## Simulation engine (`packages/simulation`)

| Module | Responsibility |
| --- | --- |
| `types.ts` | Domain model: Association, Match, Tournament, entries, statistics |
| `rankings.ts` | Bundled 211-association dataset + ranking provenance constants |
| `engine.ts` | Tournament creation, preliminary allocation, seeded bracket, match simulation, progression, validation |
| `random.ts` | Seeded RNG (mulberry32-style), hash, clamp, Poisson sampler |
| `bracket.ts` | Bracket geometry helpers (leaf ranges, quarter windows) + unit tests |
| `statistics.ts` | Upsets, goal leaders, biggest wins, confederation wins, seed survival |
| `persistence.ts` | IndexedDB save/load/clear of the current tournament |
| `export.ts` | JSON + CSV export helpers |

### Engine guarantees

- `createTournament` validates exactly 211 unique associations/ranks and allocates exactly 83 preliminary matches or throws.
- `populateMainBracket` requires all 83 preliminary winners before assigning seeds 1–128; it throws otherwise.
- `validateTournament` checks the §11 acceptance table: 166/45/83/128 entrants, 64/32/16/8/4/2/1 knockout fixtures, 210 total matches, one champion, 210 eliminations, no duplicate bracket entries.
- `resetRound` restores the per-round snapshot taken before the first simulated match of that round.

### Match model

Each `Match` records: round, number, label, scheduled date/month, status (`SCHEDULED`/`IN_PROGRESS`/`COMPLETED`/`POSTPONED`), home/away entries, neutral venue, stadium, regulation score, extra-time score, penalty score, winner, `decidedBy`, `statistics` (possession, shots, xG) and `simulation` provenance (seed, upset flag, ranking gap, xG).

## UI (`packages/landing`)

Two routes under `/simulation`: `/simulation/seed` (`SimulationApp`, client component) with a tab bar — each tab is a view component, deep-linkable via URL hash (`#bracket`, `#teams`, …) — and `/simulation/monte-carlo`, a batch runner that plays thousands of tournaments and reports aggregated championship odds, confederation titles, and seed survival.

| Tab | View |
| --- | --- |
| `overview` | Dashboard: metrics, calendar, current-round fixtures, recent results, upsets |
| `bracket` | 128-team bracket, quarter navigation, SVG connectors, search/confederation filters |
| `preliminary` | 83 fixtures grouped by confederation + cross-confed play-offs |
| `teams` | Searchable directory of all 211 associations |
| `matches` | Match centre: all 210 fixtures, expandable stat detail |
| `statistics` | Analytics: goals, wins, upsets, confederation, seed survival |

Shared components: `MatchCard` (compact fixture card), `Controls` (simulate/undo/settings/export panel), `TeamDetailPanel` (slide-over team progression), `shared.tsx` (`Flag`, `TeamName`, `associationMap`, `matchScore`, `shortDate`, `cx`).

## Data pipeline (`packages/data`)

| Script | Output |
| --- | --- |
| `query.py` | `out/rankings.{csv,json}` + `landing/src/data/rankings.json` |
| `scrape.py` | `out/scrape/` — competitions, seasons, stages, 104 WC2026 matches, per-match details (lineups/stats), 9,675 events, 48 teams, 16 stadiums, 235 countries, 6 confederations, rankings |

## Settings exposed

`SimulationSettings`: realism (`SIMPLE`/`BALANCED`/`ADVANCED`), upset frequency (`LOW`/`NORMAL`/`HIGH`), home advantage (`OFF`/`NORMAL`/`STRONG`), team form, extra time, penalties. Configured per `TournamentConfiguration` at creation; the random seed is user-configurable and reproducible.
