# AGENTS.md — packages/landing

Next.js 16 (App Router) static-export site for open.fifa.world.cup, deployed to
GitHub Pages at `https://hieudoanm.github.io/open.fifa.world.cup/`
(`basePath: "/open.fifa.world.cup"` in production).

## Commands

```bash
pnpm install
pnpm run dev            # dev server
pnpm run build          # static export -> out/
pnpm run lint           # eslint
pnpm run typecheck      # tsc --noEmit
pnpm run test           # vitest
pnpm run test:coverage  # vitest + v8, 80% thresholds enforced
```

## Structure

- `src/app/layout.tsx` — metadata, fonts, global `Navbar`/`Footer` (content via
  props).
- `src/app/page.tsx` — home page content.
- `src/app/{manifest,robots,sitemap}.ts` — PWA/SEO routes, all `force-static`.
- `src/lib/seo.ts` — canonical site constants (name, URL, base path, OG image,
  JSON-LD).
- `src/components/molecules/` — shared components (`Navbar`, `Hero`, `CTA`,
  `Features`, `Footer`, `SectionHead`, `Terminal`). Keep them generic — pass
  content via props.
- `src/app/globals.css` — Tailwind v4 + the monochrome `fifa-light` DaisyUI
  theme.
- `public/` — generated branding output; canonical sources live in
  `assets/branding/svg/` (see `assets/AGENTS.md`). Do not hand-edit.

## Conventions

- Keep `output: "export"` — the site must build to static HTML in `out/`; no
  server features.
- `basePath`/`assetPrefix` are `/open.fifa.world.cup` in production builds;
  `next/link` and metadata get it automatically, raw asset paths must include
  `BASE_PATH` from `@/lib/seo`.
- Monochrome palette (black-ish/white-ish); red is reserved for errors only.
  Buttons are flat and fully rounded.
- Fonts: Inter via `next/font`.
- Design follows the "AI unslop" rules: no filler badges, monospace only for
  code/commands.
- Content must stay honest — do not claim datasets exist before their first
  release ships.

## Validation

`pnpm run lint` + `pnpm run typecheck` + `pnpm run test:coverage` (80% gate) +
`pnpm run build` (static export must produce `out/`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may
all differ from your training data. Read the relevant guide in
`node_modules/next/dist/docs/` (resolved from this file's directory; in
monorepos the `next` package may not be visible from the repo root) before
writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at
`node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a
diff only re-creates the uncommitted change; committing it with your work keeps
the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during
`next dev` or `next build` are part of the `experimental.agentUpgrade` workflow.
Follow these reminders' instructions while respecting user instructions
declining upgrades.

<!-- END:nextjs-agent-upgrade -->
