# 06 — API specification

## Simulation engine API (`@open.fifa.world.cup/simulation`)

Pure functions; all take and return `Tournament` (immutable updates).

| Function | Signature | Notes |
| --- | --- | --- |
| `createTournament` | `(associations, configuration?) => Tournament` | Validates 211 unique teams; allocates 83 prelims + 127 empty knockout fixtures |
| `defaultConfiguration` | `(competitionYear?, randomSeed?) => TournamentConfiguration` | Defaults: 2026, `open-world-cup-2026`, `DEFAULT_SETTINGS` |
| `simulateMatch` | `(tournament, matchId, associations) => Tournament` | Throws if participants missing; snapshots round; advances winner; populates bracket when prelims finish |
| `simulateRound` | `(tournament, associations, round?) => Tournament` | All incomplete matches in `round` (default `currentRound`) |
| `simulateWholeTournament` | `(tournament, associations) => Tournament` | All rounds in `ROUND_SEQUENCE` order (immutable, clones per match) |
| `simulateTournamentInPlace` | `(tournament, associations) => Tournament` | Same, but mutates the given state — used by the Monte Carlo runner |
| `resetRound` | `(tournament, round) => Tournament` | Restores pre-round snapshot; drops later snapshots |
| `resetTournament` | `(tournament, associations, randomSeed?) => Tournament` | Fresh edition, same associations |
| `postponeMatch` / `resumePostponedMatch` | `(tournament, matchId) => Tournament` | +7 days / back to scheduled |
| `validateTournament` | `(tournament) => ValidationResult` | §11 acceptance checks |
| `computeStatistics` | `(tournament, associations) => TournamentStatistics` | Derived analytics |
| `seededPositions` | `(size) => number[]` | Recursive seeded placement; power-of-two only |
| `allocatePreliminary` | `(associations, tournamentId, year) => PreliminaryAllocation` | Regional pairing + cross-confed leftovers |
| `ratingsFor` | `(association) => TeamRatings` | Rank/points → attack/defense/keeper/overall |
| `simulateFootballMatch` | `(home, away, settings, seed, neutral?) => MatchResult` | Poisson model; ET + penalties |

### UI state (`_components/SimulationApp.tsx`)

The tournament lives in React state inside `SimulationApp`; mutating handlers (`handleSimulateRound`, `handleSimulateTournament`, `handleResetRound`, `handleResetTournament`, postpone/resume, settings changes) call the pure engine functions above and persist the result via `saveTournament`. There is no separate store — the component is the single owner of tournament state.

## Upstream FIFA API v3 (data pipeline only)

Base `https://api.fifa.com/api/v3`, `language=en`, browser UA required.

| Endpoint | Used for |
| --- | --- |
| `fifarankings/rankings/rankingsbyschedule?rankingScheduleId=` | Rankings (query.py, scrape.py) |
| `competitions/{id}`, `seasons?idCompetition=`, `stages?idCompetition=&idSeason=` | WC2026 metadata |
| `calendar/matches?idCompetition=&idSeason=&count=500` | All 104 WC2026 fixtures (cursor broken — one big page) |
| `live/football/{c}/{s}/{st}/{m}` | Match detail: lineups, coaches, bookings, stats |
| `timelines/{c}/{s}/{st}/{m}` | Match events (goals, cards, subs, VAR) |
| `teams/{id}`, `stadiums/{id}`, `countries`, `confederations` | Reference data |

Dead ends (verified): `/calendar/standing`, list-style `/teams`, `/persons/{id}`, `/statistics/*`, and any schedule-discovery endpoint — ranking schedule IDs must be known.

## Errors

Engine functions throw `Error` with descriptive messages (unknown match, missing participants, unseeded bracket, invalid association set). `scrape.py`/`query.py` exit 1 with a stderr message on empty results.
