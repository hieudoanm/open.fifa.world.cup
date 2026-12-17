# open.fifa.world.cup

**What if every country in the world entered the same World Cup?**

This is the [FIFA Open World Cup Simulator](https://hieudoanm.github.io/open.fifa.world.cup/simulation) — a free, open-source tournament engine that puts all **211 FIFA member associations** into a single knockout draw, frozen at the official November 2026 world ranking. No account, no server, no install: press a button and watch a full World Cup unfold in your browser.

## The biggest World Cup ever played

- **211 teams enter.** The top 45 qualify directly; the other 166 fight through **83 regional preliminaries**, paired inside their confederation — the worse-ranked team always hosts, so minnows get a home tie.
- **A real bracket.** The 128 qualifiers are drawn tennis-style: seeds 1–2 in opposite halves, 3–4 split, 5–8 in separate quarters — then 127 knockout matches decide the champion.
- **210 matches, September to May.** Extra time, penalty shootouts, home advantage, team form — the drama is all there.

## Why it's different

- **Deterministic by design.** Every result derives from a per-match seed. Same seed → same champion, every time. Every upset stores its ranking gap, xG, and the exact RNG seed that produced it — fully auditable.
- **Real football logic.** Rankings drive expected goals through a Poisson model; favorites are never guaranteed. Tune realism, upset frequency, and home advantage to taste.
- **A complete experience.** Dashboard, bracket explorer with SVG connectors, preliminary board, team records, match centre, and tournament statistics — plus JSON/CSV export and IndexedDB persistence, so a half-played cup survives a reload.
- **Truly open.** The engine is a standalone TypeScript package with no framework dependencies; the site is a static export; the data pipeline is plain Python. MIT licensed, on GitHub.

## Try it now

**→ [Play the simulator](https://hieudoanm.github.io/open.fifa.world.cup/simulation)**

Curious how it works under the hood? Read [How the simulation works](https://hieudoanm.github.io/open.fifa.world.cup/blog/how-the-simulation-works/) on the [blog](https://hieudoanm.github.io/open.fifa.world.cup/blog).

## For developers

The repo is a pnpm + Turborepo monorepo: `packages/simulation` (the engine), `packages/landing` (the site), `packages/data` (FIFA API scrapers). See [`AGENTS.md`](AGENTS.md) for the technical map and [`docs/`](docs/README.md) for the full specification.

## License

MIT — see [`LICENSE`](LICENSE).
