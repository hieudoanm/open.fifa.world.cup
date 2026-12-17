# 03 — User stories

## Spectator

- As a fan, I want to pick a random seed and watch an entire 211-team World Cup play out so I can see whether a minnow can lift the trophy.
- As a tactician, I want to simulate round-by-round and pause between matches so I can inspect every upset as it happens.

## Analyst

- As a data person, I want every match to carry xG, shots, possession, and the RNG seed so results are auditable and reproducible.
- As a historian, I want the bracket frozen once seeded so "what if" scenarios stay comparable across runs.

## Developer

- As a contributor, I want the engine usable without React so it can be extracted into an SDK or run in tests/CI.
- As a maintainer, I want deterministic seeds so bug reports include a replayable tournament.

## Concrete scenarios

1. **First run** — open `/simulation/seed`, see 211 associations and 83 scheduled preliminaries; press _Simulate preliminary round_; watch winners populate the Round of 128.
2. **Bracket dive** — switch to Quarter 3, find the eventual finalist's path, click their flag to open the progression panel.
3. **Upset hunt** — finish the tournament, open Statistics, sort upsets by ranking gap, export the JSON for the biggest one.
4. **Replay** — reload mid-tournament: IndexedDB restores exact state. _Reset tournament_ with a new seed starts a fresh edition.
5. **Data refresh** — run `python3 packages/data/query.py` after a new FIFA ranking release, regenerate `rankings.ts`, rebuild.
