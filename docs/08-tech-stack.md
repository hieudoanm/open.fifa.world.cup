# 08 — Tech stack

| Layer         | Choice                                                 |
| ------------- | ------------------------------------------------------ |
| Framework     | Next.js 16.5.2 (App Router, `output: "export"`)        |
| UI            | React 19.3.1, TypeScript 6 (strict, no `any`)          |
| Styling       | Tailwind CSS 4.3 + DaisyUI 5.8 (`fifa-light` theme)    |
| State         | React state in `SimulationApp` + IndexedDB persistence |
| Icons         | react-icons (Phosphor `pi` set)                        |
| Persistence   | IndexedDB (`_lib/persistence.ts`)                      |
| Data pipeline | Python 3.15 stdlib only (`urllib`, `csv`, `json`)      |
| Tests         | Vitest 5 + Testing Library + jsdom                     |
| Lint/format   | ESLint 10 (eslint-config-next), Prettier 3             |
| Monorepo      | pnpm 12 workspaces + Turborepo                         |
| CI            | GitHub Actions → lint/typecheck/test/build → Pages     |

## Key decisions

- **No chart library yet** — statistics are table/badge based; add Recharts/Plotly only if analytics pages need charts.
- **No backend** — static export + IndexedDB keeps the app free, offline-capable, and Pages-deployable.
- **React state over a store** — a single `SimulationApp` owns the tournament; engine calls stay outside components and updates are immutable, so no extra state library is needed.
- **Custom SVG bracket** — no bracket library models seeded advancement + quarter slicing cleanly; geometry is ~100 lines in `bracket.ts`.
- **Python stdlib for scrapers** — zero-install data pipeline; `uv` optional, never required.

## Versions pinned

See `packages/landing/package.json` and root `package.json`; `pnpm-workspace.yaml` pins the workspace; `renovate.json` manages updates.
