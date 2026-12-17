# open.fifa.world.cup — documentation

`open.fifa.world.cup` is two things in one repository:

1. **FIFA Open World Cup Simulator** — a deterministic, browser-based tournament engine that lets all 211 FIFA member associations enter a fictional World Cup: 166 teams fight through regional preliminaries, 83 winners join 45 direct qualifiers, and the resulting 128 teams meet in a tennis-style seeded knockout bracket for 210 simulated matches.
2. **Open data pipeline** — Python scrapers that pull the public FIFA API v3 (rankings, fixtures, match details, events, teams, stadiums) into versioned CSV/JSON datasets.

## Document index

| No | File | Contents |
| --- | --- | --- |
| 00 | [overview](./00-overview.md) | Product vision, scope, non-goals |
| 01 | [requirements](./01-requirements.md) | Functional and non-functional requirements |
| 02 | [features](./02-features.md) | Feature catalogue: engine, UI, data |
| 03 | [user-stories](./03-user-stories.md) | Personas and usage scenarios |
| 04 | [architecture](./04-architecture.md) | Monorepo layout, module boundaries, data flow |
| 05 | [data-model](./05-data-model.md) | Domain entities and tournament state shape |
| 06 | [api-specification](./06-api-specification.md) | Simulation engine API and FIFA upstream endpoints |
| 07 | [ui-ux-design](./07-ui-ux-design.md) | Pages, bracket visualisation, interaction model |
| 08 | [tech-stack](./08-tech-stack.md) | Framework, styling, state, persistence, testing |
| 09 | [testing-strategy](./09-testing-strategy.md) | Unit, validation, and scenario tests |
| 10 | [implementation-plan](./10-implementation-plan.md) | Build phases and deliverables |
| 11 | [deployment](./11-deployment.md) | GitHub Pages, base path, CI pipeline |
| 12 | [operations](./12-operations.md) | Running the scrapers, refreshing data, troubleshooting |

## Quick start

```bash
pnpm install
pnpm --filter @open.fifa.world.cup/landing dev   # http://localhost:3000
pnpm --filter @open.fifa.world.cup/landing build # static export → out/

python3 packages/data/query.py    # rankings → CSV + JSON
python3 packages/data/scrape.py   # full WC2026 scrape → out/scrape/
```
