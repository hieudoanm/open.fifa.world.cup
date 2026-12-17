# AGENTS.md — packages/data

FIFA API v3 data pipeline for `open.fifa.world.cup`. Two stdlib-only Python scripts — `query.py` (rankings → CSV/JSON) and `scrape.py` (full WC2026 scrape → `out/scrape/`). See `README.md` for outputs and flags.

## Environment

- uv project (`pyproject.toml`), `requires-python = "==3.15.3"`, **no dependencies** — scripts use only the stdlib (`urllib`, `csv`, `json`, `argparse`, `time`).
- `uv sync` once; run scripts as `uv run python query.py` / `uv run python scrape.py`. Plain `python3` also works.
- `.venv/`, `__pycache__/` gitignored here; `out/` is gitignored at the repo root — generated datasets are never committed.

## Commands

```bash
uv sync
uv run python query.py --schedule <ID>     # rankings refresh
uv run python scrape.py                    # full scrape (~2 min, ~270 requests)
uv run python scrape.py --no-details       # fixtures + reference only
```

## Conventions

- Stdlib only — do not add dependencies without a reason; if deps become necessary, declare them in `pyproject.toml` and regenerate `uv.lock`.
- Politeness: `scrape.py` sleeps `--delay` (default 0.1 s) between requests; keep it ≥ 0.1 for live runs.
- `query.py` writes three outputs — keep the 12-column CSV contract and the `landing/src/data/rankings.json` copy in sync.
- API quirks (pagination cursor broken, dead endpoints, browser UA required) are documented in `scrape.py`'s docstring and `README.md` — preserve them when editing.

## Validation

- `uv run python query.py --help` / `uv run python scrape.py --help` parse cleanly.
- A live smoke run of `query.py` should print `211` teams.
- Repo-level: `pnpm typecheck && pnpm lint && pnpm test && pnpm build` from the root (unaffected by this package, but required before done).
