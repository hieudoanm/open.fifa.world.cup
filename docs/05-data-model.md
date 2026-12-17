# 05 — Data model

All types live in `packages/simulation/src/types.ts` (`@open.fifa.world.cup/simulation`).

## Association

Bundled registry (211 rows, generated from the FIFA ranking API):

```ts
interface Association {
  id: string; // "fifa-<fifaTeamId>"
  fifaTeamId: string;
  name: string;
  countryCode: string; // ISO-3, e.g. "ESP"
  confederation: Confederation; // UEFA|CAF|AFC|CONCACAF|CONMEBOL|OFC
  fifaRank: number; // 1–211, frozen
  previousRank: number;
  totalPoints: number;
  ratedMatches: number;
  flagUrl: string; // FIFA CDN picture URL
}
```

## Tournament

```ts
interface Tournament {
  id: string; // owc-<year>-<seedHash>
  edition: string; // "2026/2027"
  competitionYear: number;
  rankingSnapshotDate: string; // "2026-11-18"
  randomSeed: string;
  configuration: TournamentConfiguration;
  status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
  currentRound: Round;
  entries: Record<string, TournamentEntry>;
  matches: Record<string, Match>;
  rounds: Record<Round, string[]>;
  preliminaryGroups: PreliminaryGroup[];
  championEntryId?: string;
  roundSnapshots: Partial<Record<Round, TournamentCore>>;
}
```

## TournamentEntry

One per association. `originalFifaRank` is immutable; `mainBracketSeed` (1–128) is assigned only after preliminaries; `entryType` is `DIRECT` (rank ≤ 45) or `PRELIMINARY` (rank ≥ 46); `status` cycles `ACTIVE` → `ELIMINATED`/`CHAMPION` with `eliminatedInRound`.

## Match

```ts
interface Match {
  id: string; // <tournamentId>-<ROUND>-<NNN>
  round: Round;
  matchNumber: number;
  label: string;
  region?: string; // confederation for preliminaries
  scheduledDate: string; // ISO
  scheduledMonth: number;
  scheduledYear: number;
  status: MatchStatus;
  firstEntryId?: string; // bracket slot A (feeds next round)
  secondEntryId?: string; // bracket slot B
  homeEntryId?: string; // worse FIFA rank hosts
  awayEntryId?: string;
  neutralVenue: boolean; // final only
  stadium: string;
  homeScore?: number;
  awayScore?: number;
  extraTimeHomeScore?: number;
  extraTimeAwayScore?: number;
  penaltyHomeScore?: number;
  penaltyAwayScore?: number;
  winnerEntryId?: string;
  decidedBy?: 'REGULATION' | 'EXTRA_TIME' | 'PENALTIES';
  statistics?: MatchStatistics; // possession, shots, xG
  simulation?: SimulationDetails; // seed, upset, rankingGap, xG
}
```

`firstEntryId`/`secondEntryId` define bracket topology; `homeEntryId`/`awayEntryId` define the fixture (home = worse rank, except the neutral final). Advancing writes the winner into the parent match's slot (`matchNumber` odd → `firstEntryId`, even → `secondEntryId`; parent = `ceil(n/2)` in the next round).

## PreliminaryGroup

```ts
interface PreliminaryGroup {
  confederation: Confederation | 'CROSS_CONFEDERATION';
  entrantIds: string[];
  matchIds: string[];
}
```

Groups preserve regional allocation for the preliminary view.

## Statistics (derived, not stored)

`computeStatistics(tournament, associations)` derives `TournamentStatistics` on demand: completed count, goals, home/away wins, shootouts, extra-time matches, biggest wins, ranked upsets, per-entry goal records, confederation wins, top-10/20/50 seed survival, and preliminary-qualifier reach by round.
