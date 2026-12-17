# AGENTS.md — packages/simulation

`@open.fifa.world.cup/simulation` — deterministic FIFA Open World Cup tournament engine, consumed by `packages/landing` as a workspace dependency. Pure TypeScript, zero runtime dependencies, DOM-free (isomorphic — runs in Node, browsers, and tests).

## What it owns

- Frozen 211-association FIFA ranking snapshot (`src/rankings.ts`, `RANKING_SNAPSHOT_DATE`, `RANKING_SOURCE`).
- Competition engine (`src/engine.ts`): `createTournament`, `allocatePreliminary` (83 regional matches), `seededPositions` (recursive tennis-style placement), `simulateFootballMatch` (Poisson xG + extra time + penalties), `simulateMatch`/`simulateRound`/`simulateWholeTournament`, `resetRound`/`resetTournament`, `postponeMatch`/`resumePostponedMatch`, `validateTournament`.
- Supporting modules: `types.ts` (domain model), `random.ts` (seeded RNG + Poisson), `statistics.ts` (upsets, goals, confederation wins, seed survival), `bracket.ts` (leaf-range/quarter-window geometry), `export.ts` (JSON/CSV serializers).
- `src/index.ts` barrel; package exports `.` and `./rankings` subpaths.

## API conventions

- All functions are pure: they take plain `Tournament` objects and return new ones via `structuredClone`; callers own state and persistence.
- Associations are passed explicitly (`associations: readonly Association[]`) — there is no module-level registry; pass `ASSOCIATIONS` from `rankings.ts`.
- Match simulation is deterministic per `${randomSeed}:${matchId}`; identical seeds reproduce identical tournaments.
- Rankings are frozen at creation; `originalFifaRank` and `mainBracketSeed` are separate properties — never conflate them.
- The worse FIFA rank hosts every match except the neutral final.

## Commands

```bash
pnpm --filter @open.fifa.world.cup/simulation build        # tsc → dist/ (types + maps)
pnpm --filter @open.fifa.world.cup/simulation typecheck    # tsc --noEmit
pnpm --filter @open.fifa.world.cup/simulation test         # vitest (tests/)
pnpm --filter @open.fifa.world.cup/simulation lint         # eslint
pnpm --filter @open.fifa.world.cup/simulation format       # prettier --write
```

From the repo root: `pnpm build` / `pnpm typecheck` / `pnpm test` cover this package via turbo (`build` depends on `^build`, so `dist/` is fresh for landing).

## Conventions

- ESM only (`"type": "module"`); internal imports use `.js` specifiers (NodeNext resolution).
- Strict TypeScript, no `any`; eslint enforces `T[]` over `Array<T>`.
- Keep the engine React-free and side-effect-free — no DOM, IndexedDB, or download APIs (those live in `packages/landing/src/app/simulation/_lib/`).
- `rankings.ts` is generated data — regenerate it from a new FIFA ranking snapshot rather than hand-editing.

## Validation

- `pnpm --filter @open.fifa.world.cup/simulation typecheck && lint && test && build` all green.
- `validateTournament` must report a valid shell for `createTournament(ASSOCIATIONS)` (211 associations, 83 preliminaries, 210 total fixtures).
