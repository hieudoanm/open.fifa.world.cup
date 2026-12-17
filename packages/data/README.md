# packages/data

FIFA API v3 data pipeline for `open.fifa.world.cup` — stdlib-only Python scripts that pull the public FIFA endpoints into CSV/JSON datasets.

Two scripts:

| Script | Purpose |
| --- | --- |
| `query.py` | Men's World Ranking → `out/rankings.{csv,json}` + landing copy |
| `scrape.py` | Full FIFA scrape (WC2026 fixtures, match details, events, teams…) |

## Setup

uv project, Python 3.15.3, **zero dependencies** — plain `python3` works too:

```bash
uv sync                                  # once — creates .venv
```

## Usage

### Rankings

```bash
uv run python query.py                                        # default schedule
uv run python query.py --schedule FRS_Male_Football_20261118 --language en
```

Writes:

- `out/rankings.csv` — flat 12-column table (rank, prev_rank, movement, team, country_code, confederation, total_points, prev_points, rated_matches, team_id, confederation_id, country_id)
- `out/rankings.json` — same rows + schedule/language/count metadata
- `../landing/src/data/rankings.json` — committed copy for the site

`--schedule` is a FIFA ranking publish date in the form `FRS_Male_Football_YYYYMMDD`; only real release dates resolve (there is no discovery endpoint).

### Full scrape

```bash
uv run python scrape.py                    # everything (~270 requests, ~2 min)
uv run python scrape.py --no-details       # fixtures + reference only
uv run python scrape.py --no-teams         # skip per-team lookups
uv run python scrape.py --schedules A B    # extra ranking schedules
uv run python scrape.py --competition 17 --season 285023 --delay 0.2
```

Output in `out/scrape/` (all gitignored via `out/`):

| File | Contents |
| --- | --- |
| `competitions.json` | Competition metadata (WC2026 = competition `17`) |
| `seasons.json` | Season metadata (WC2026 = season `285023`) |
| `stages.json` | Tournament stages incl. Final |
| `matches.json` / `.csv` | 104 WC2026 fixtures — scores, stadium/city, attendance |
| `match_details.json` | Per-match `live/football` payloads — lineups, coaches, stats |
| `match_events.json` / `.csv` | 9,675 timeline events — goals, cards, subs, VAR |
| `teams.json` | 48 national teams with FIFA profiles |
| `stadiums.json` | 16 venues |
| `countries.json` | 235 countries |
| `confederations.json` | 6 confederations |
| `rankings.{json,csv}` | Rankings for each `--schedules` entry |

## FIFA API quirks (verified)

- `calendar/matches` pagination cursor is broken — `count=500` covers the whole season in one call.
- `/calendar/standing`, list-style `/teams`, `/persons/{id}` are dead.
- A browser `User-Agent` is required for reliable responses.
- Ranking schedule IDs must be known; they only resolve on real FIFA release dates.

## Notes

- `out/` is gitignored — datasets are regenerated, not committed.
- The simulator (`packages/landing/src/app/simulation/`) bundles its own `rankings.ts` generated from the same snapshot; `query.py` keeps `landing/src/data/rankings.json` in sync.
