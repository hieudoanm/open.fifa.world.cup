# Contributing

Thanks for your interest in open.fifa.world.cup.

## Ground rules

- Keep changes small and focused; match the surrounding code style.
- Conventional Commits are enforced by commitlint (`feat:`, `fix:`, `docs:`, `chore:`, …).
- Datasets must include provenance (source + ingestion date) and ship as versioned releases — do not commit raw data dumps.
- Branding changes go through `assets/branding/svg/` + the sync scripts, never by editing `packages/landing/public/` directly.

## Checks before submitting

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

Git hooks (installed by `pnpm install`) run lint-staged + commitlint on commit.

## License

By contributing you agree your contributions are licensed under the MIT License (see `LICENSE`).
