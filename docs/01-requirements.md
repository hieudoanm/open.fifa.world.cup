# 01 — Requirements

## Functional requirements

### Participants and ranking

- Exactly **211 associations**, each with a unique id, name, country code, confederation, flag, frozen FIFA rank, previous rank, and total points.
- Rankings are **frozen at tournament creation** and never updated.
- Original FIFA rank and main-bracket seed are separate properties.

### Preliminary round

- Seeds ranked 46–211 enter; seeds 1–45 receive byes (45 direct qualifiers).
- Exactly **83 matches**, paired highest-vs-lowest **within each confederation**; odd regional leftovers meet in deterministic cross-confederation play-offs.
- The worse FIFA rank hosts (home advantage); winners advance with their original rank preserved.

### Seeding and bracket

- After preliminaries, the 128 qualifiers are sorted by original FIFA rank and assigned main-bracket seeds 1–128.
- A fixed **tennis-style seeded placement** distributes top seeds across quarters (`seededPositions(128)`).
- The bracket is generated once and **never redrawn, reseeded, or moved**.

### Match simulation

- Poisson goal model over attack/defense/goalkeeper ratings derived from rank + points; home advantage, form, and upset-frequency modifiers.
- Extra time, then penalty shootouts; every match is decisive.
- Fully deterministic per `randomSeed:matchId`; identical seeds reproduce identical tournaments.

### Application

- Pages: dashboard, bracket, preliminary, teams, match centre, statistics (see [07-ui-ux-design](./07-ui-ux-design.md)).
- Simulate one match, one round, or the whole tournament; undo a round; reset with a new seed; postpone/resume matches.
- Persist to IndexedDB; export JSON and CSV.

## Non-functional requirements

- Strict TypeScript, no `any`; functional components; engine logic is React-independent.
- Static export (`output: "export"`) deployable to GitHub Pages.
- Deterministic, offline-capable simulation.
- Dark-first minimal design; desktop-optimised bracket.

## Data requirements

- `ASSOCIATIONS` must contain exactly 211 entries with unique ids and contiguous ranks 1–211 (enforced by `validateAssociations`).
- Ranking data provenance: FIFA API v3 `rankingsbyschedule`, schedule `FRS_Male_Football_20261118`, snapshot date 2026-11-18.
