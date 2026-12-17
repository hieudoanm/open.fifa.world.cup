# 07 — UI/UX design

Design direction: premium sports analytics — Linear-grade navigation, ESPN information hierarchy, tennis-draw bracket. Minimal, flat, subtle borders, monochrome `fifa-light` DaisyUI theme (near-white surfaces, near-black primary, red reserved for errors), fully-rounded buttons, compact match cards.

## Information architecture

```text
/                      marketing home (hero → simulator tabs → format → features)
/simulation            hub — two cards: seeded run vs Monte Carlo
/simulation/seed       the seeded application — six tabs, hash deep-links:
  #overview            dashboard — metrics, calendar, current fixtures,
                       recent results, upsets, snapshot
  #bracket             128-team bracket (the hero view)
  #preliminary         83 fixtures by confederation
  #teams               211-team directory (search/sort/filter)
  #matches             match centre — expandable stat detail per fixture
  #statistics          analytics panels
```

`SimulationApp` renders the tab bar and owns all tournament state; `TeamDetailPanel` is a slide-over reachable from any team name anywhere in the app.

## Bracket visualisation

- Columns = rounds (R128 → Final) computed inside `BracketView`; `packages/simulation/src/bracket.ts` holds the shared leaf-range/quarter-window geometry covered by unit tests.
- SVG elbow connectors join each match to its two feeders (`matchNumber*2-1`, `*2` in the previous round).
- Quarter mode slices the leaf window (0–31 / 32–63 / 64–95 / 96–127); the final spans all quarters and stays visible.
- Team search and round filter **dim** non-matching cards rather than removing them, preserving layout.
- Home/away indicated per row; winner highlighted, loser dimmed; badges for Postponed / Neutral / Pens.

## Match card anatomy

Header (round label · region · status badges) → two team rows (flag, name, seed/rank, score) → footer (date, result incl. penalties). Clicking a team name opens `TeamDetailPanel`; clicking the card selects the match.

## Team panel

`TeamDetailPanel` slide-over: flag, name, confederation, FIFA rank, bracket seed, entry route, status; upcoming and played matches via `MatchCard`.

## States and feedback

- `SimulationApp` renders a loading shell until IndexedDB hydration finishes (prevents SSR/client mismatch; the route is a client component).
- Controls surface live validation (`validateTournament`) and round progress (`completed/total`).
- Upsets are first-class: flagged in match simulation details, ranked by gap on dashboard and statistics pages.
