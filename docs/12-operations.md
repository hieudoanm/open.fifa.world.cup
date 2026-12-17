# 12 — Operations

## Refreshing rankings

`packages/data` is a uv project (Python 3.15.3, stdlib-only deps):

```bash
cd packages/data
uv sync                 # once — creates .venv
uv run python query.py --schedule <NEW_SCHEDULE_ID> --language en
# or plain python3 — the scripts only use the stdlib
```

Writes `out/rankings.{csv,json}` **and** `packages/landing/src/data/rankings.json`. To roll the simulator onto a new snapshot, regenerate `src/app/simulation/_lib/rankings.ts` from that JSON (same `Association` shape) and rebuild.

Ranking schedule IDs look like `FRS_Male_Football_YYYYMMDD` but only resolve for actual FIFA release dates — there is no discovery endpoint.

## Scraping the full dataset

```bash
cd packages/data
uv run python scrape.py                    # everything (~270 requests, ~2 min)
uv run python scrape.py --no-details       # fixtures + reference only
uv run python scrape.py --no-teams         # skip per-team lookups
uv run python scrape.py --schedules A B    # extra ranking schedules
```

Output: `out/scrape/*.json` + `matches.csv`, `match_events.csv`, `rankings.csv` — all gitignored (`out/`). Politeness delay defaults to 0.1 s (`--delay`).

### FIFA API quirks (verified)

- `calendar/matches` pagination cursor is broken — use `count=500`.
- `/calendar/standing`, list `/teams`, `/persons/{id}` are dead.
- A browser `User-Agent` is required for reliable responses.
- `200 null` means "not found", not an error.

## Local development

```bash
pnpm install
pnpm --filter @open.fifa.world.cup/landing dev      # :3000
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

Simulator state persists in IndexedDB (`open-fifa-world-cup-simulation`); clear site data or use _New edition_ to start fresh.

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| Blank sim pages | JS disabled or hydration blocked — check console for IndexedDB errors |
| `Expected 166 preliminary entrants` | `rankings.ts` must contain exactly 211 unique ranks 1–211 |
| Bracket empty after prelims | All 83 preliminary matches must be `COMPLETED` first |
| Scrape HTTP 400/403 | Missing `language` param produces `?&`; fixed — update script if forked |
| Flags missing | FIFA CDN `flags-sq-2/{code}` URLs; offline = blank placeholders |
