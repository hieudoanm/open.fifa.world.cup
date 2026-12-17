# 09 — Testing strategy

## Layers

| Layer | Tool | Scope |
| --- | --- | --- |
| Unit | Vitest + Testing Library | Engine, bracket geometry, store, components |
| Validation | `validateTournament` | §11 acceptance table, run in-app + tests |
| Scenario | Deterministic seeds | Scripted edge cases (below) |
| E2E | Playwright (planned) | Full simulate-tournament flow |
| Data | `scrape.py`/`query.py` smoke | Live FIFA API fetches (manual, not CI) |

## Existing coverage

- `__tests__/bracket.test.ts` — leaf ranges tile 0–127 contiguously per round, quarter windows partition the bracket, seed→leaf map is a bijection with seeds 1/2 in opposite halves, quarter filtering counts.
- Marketing component tests under `src/components/molecules/__tests__/`.
- Page/layout/SEO tests under `src/app/__tests__/`.

## Required scenario tests (§11)

Implement as Vitest cases over `createTournament` + `simulateWholeTournament`:

1. Fixture counts — 211 entries, 166 prelim entrants, 45 direct, 83/64/32/16/8/4/2/1 matches, 210 total, 1 champion, 210 eliminated.
2. Lowest-ranked team wins its preliminary match (force via crafted seed or direct `simulateFootballMatch` assertion over many seeds).
3. Top seed loses R128 — achievable statistically across seeds; assert the engine _can_ produce it (never guaranteed per-match).
4. Penalty shootout occurs — sweep seeds until `decidedBy === 'PENALTIES'`.
5. Same seed → identical tournament (deep-equal two runs).
6. `resetRound` restores exact pre-round state.
7. Persistence round-trip — `saveTournament`/`loadTournament` (fake-indexeddb or jsdom shim).
8. Reload halfway — covered by persistence test.

## Commands

```bash
pnpm --filter @open.fifa.world.cup/landing test            # vitest run
pnpm --filter @open.fifa.world.cup/landing test:coverage   # 80% gate
pnpm typecheck && pnpm lint && pnpm build                  # CI parity
```
