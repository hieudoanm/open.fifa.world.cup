import { RANKING_SNAPSHOT_DATE } from './rankings.js';
import { clamp, createRng, hashString, poisson } from './random.js';
import type {
  Association,
  Confederation,
  Match,
  PreliminaryGroup,
  Round,
  SimulationSettings,
  TeamRatings,
  Tournament,
  TournamentConfiguration,
  TournamentCore,
  TournamentEntry,
} from './types.js';

export const ROUND_SEQUENCE: readonly Round[] = [
  'PRELIMINARY',
  'ROUND_128',
  'ROUND_64',
  'ROUND_32',
  'ROUND_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'FINAL',
] as const;

export const ROUND_LABELS: Record<Round, string> = {
  PRELIMINARY: 'Preliminary round',
  ROUND_128: 'Round of 128',
  ROUND_64: 'Round of 64',
  ROUND_32: 'Round of 32',
  ROUND_16: 'Round of 16',
  QUARTER_FINALS: 'Quarter-finals',
  SEMI_FINALS: 'Semi-finals',
  FINAL: 'Final',
};

export const ROUND_CALENDAR: Record<
  Round,
  { month: number; yearOffset: number; teams: number; fixtures: number }
> = {
  PRELIMINARY: { month: 9, yearOffset: 0, teams: 166, fixtures: 83 },
  ROUND_128: { month: 10, yearOffset: 0, teams: 128, fixtures: 64 },
  ROUND_64: { month: 11, yearOffset: 0, teams: 64, fixtures: 32 },
  ROUND_32: { month: 12, yearOffset: 0, teams: 32, fixtures: 16 },
  ROUND_16: { month: 2, yearOffset: 1, teams: 16, fixtures: 8 },
  QUARTER_FINALS: { month: 3, yearOffset: 1, teams: 8, fixtures: 4 },
  SEMI_FINALS: { month: 4, yearOffset: 1, teams: 4, fixtures: 2 },
  FINAL: { month: 5, yearOffset: 1, teams: 2, fixtures: 1 },
};

const CONFEDERATION_ORDER: readonly Confederation[] = [
  'UEFA',
  'CAF',
  'AFC',
  'CONCACAF',
  'CONMEBOL',
  'OFC',
] as const;

export const DEFAULT_SETTINGS: SimulationSettings = {
  realism: 'BALANCED',
  upsetFrequency: 'NORMAL',
  homeAdvantage: 'NORMAL',
  teamForm: true,
  extraTime: true,
  penalties: true,
};

export const defaultConfiguration = (
  competitionYear = 2026,
  randomSeed = 'open-world-cup-2026'
): TournamentConfiguration => ({
  edition: `${competitionYear}/${competitionYear + 1}`,
  competitionYear,
  randomSeed,
  settings: DEFAULT_SETTINGS,
});

export const matchId = (
  tournamentId: string,
  round: Round,
  matchNumber: number
): string => `${tournamentId}-${round}-${String(matchNumber).padStart(3, '0')}`;

const scheduledDate = (
  competitionYear: number,
  round: Round,
  matchNumber: number
): { iso: string; month: number; year: number } => {
  const calendar = ROUND_CALENDAR[round];
  const year = competitionYear + calendar.yearOffset;
  const day =
    1 +
    Math.floor(((matchNumber - 1) * 26) / Math.max(1, calendar.fixtures - 1));
  const month = calendar.month;
  return {
    iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T15:00:00.000Z`,
    month,
    year,
  };
};

const createMatch = (
  tournamentId: string,
  competitionYear: number,
  round: Round,
  matchNumber: number,
  patch: Partial<Match> = {}
): Match => {
  const date = scheduledDate(competitionYear, round, matchNumber);
  return {
    id: matchId(tournamentId, round, matchNumber),
    tournamentId,
    round,
    matchNumber,
    label: `${ROUND_LABELS[round]} ${matchNumber}`,
    scheduledDate: date.iso,
    scheduledMonth: date.month,
    scheduledYear: date.year,
    status: 'SCHEDULED',
    neutralVenue: round === 'FINAL',
    stadium:
      round === 'FINAL'
        ? 'FIFA Open World Cup Neutral Final Stadium'
        : 'Host association stadium',
    ...patch,
  };
};

const sortByRank = (associations: readonly Association[]): Association[] =>
  [...associations].sort((a, b) => a.fifaRank - b.fifaRank);

interface PreliminaryAllocation {
  matches: Match[];
  groups: PreliminaryGroup[];
}

const preliminaryPair = (
  tournamentId: string,
  competitionYear: number,
  matchNumber: number,
  higher: Association,
  lower: Association,
  region: string
): Match =>
  createMatch(tournamentId, competitionYear, 'PRELIMINARY', matchNumber, {
    firstEntryId: higher.id,
    secondEntryId: lower.id,
    homeEntryId: lower.id,
    awayEntryId: higher.id,
    region,
  });

export const allocatePreliminary = (
  associations: readonly Association[],
  tournamentId: string,
  competitionYear: number
): PreliminaryAllocation => {
  const entrants = sortByRank(associations).filter(
    (association) => association.fifaRank >= 46
  );
  if (entrants.length !== 166) {
    throw new Error(
      `Expected 166 preliminary entrants, received ${entrants.length}`
    );
  }

  const matches: Match[] = [];
  const groups: PreliminaryGroup[] = [];
  const leftovers: Association[] = [];
  let matchNumber = 1;

  for (const confederation of CONFEDERATION_ORDER) {
    const regional = entrants.filter(
      (association) => association.confederation === confederation
    );
    const queue = [...regional];
    const matchIds: string[] = [];
    while (queue.length >= 2) {
      const higher = queue.shift();
      const lower = queue.pop();
      if (!higher || !lower) break;
      const match = preliminaryPair(
        tournamentId,
        competitionYear,
        matchNumber,
        higher,
        lower,
        confederation
      );
      matches.push(match);
      matchIds.push(match.id);
      matchNumber += 1;
    }
    if (queue[0]) leftovers.push(queue[0]);
    groups.push({
      confederation,
      entrantIds: regional.map((association) => association.id),
      matchIds,
    });
  }

  const cross = sortByRank(leftovers);
  const crossIds: string[] = [];
  const crossEntrants: string[] = cross.map((association) => association.id);
  while (cross.length >= 2) {
    const higher = cross.shift();
    const lower = cross.pop();
    if (!higher || !lower) break;
    const match = preliminaryPair(
      tournamentId,
      competitionYear,
      matchNumber,
      higher,
      lower,
      'Cross-confederation'
    );
    matches.push(match);
    crossIds.push(match.id);
    matchNumber += 1;
  }
  groups.push({
    confederation: 'CROSS_CONFEDERATION',
    entrantIds: crossEntrants,
    matchIds: crossIds,
  });

  if (matches.length !== 83) {
    throw new Error(
      `Expected 83 preliminary matches, allocated ${matches.length}`
    );
  }
  return { matches, groups };
};

export const seededPositions = (size: number): number[] => {
  if (size < 2 || (size & (size - 1)) !== 0) {
    throw new Error('Seeded bracket size must be a power of two');
  }
  let positions = [1, 2];
  while (positions.length < size) {
    const complement = positions.length * 2 + 1;
    positions = positions.flatMap((seed) => [seed, complement - seed]);
  }
  return positions;
};

const createEntries = (
  associations: readonly Association[],
  tournamentId: string
): Record<string, TournamentEntry> =>
  Object.fromEntries(
    associations.map((association) => [
      association.id,
      {
        id: association.id,
        tournamentId,
        associationId: association.id,
        originalFifaRank: association.fifaRank,
        entryType: association.fifaRank <= 45 ? 'DIRECT' : 'PRELIMINARY',
        status: 'ACTIVE',
      } satisfies TournamentEntry,
    ])
  );

const emptyRounds = (): Record<Round, string[]> => ({
  PRELIMINARY: [],
  ROUND_128: [],
  ROUND_64: [],
  ROUND_32: [],
  ROUND_16: [],
  QUARTER_FINALS: [],
  SEMI_FINALS: [],
  FINAL: [],
});

const validateAssociations = (associations: readonly Association[]): void => {
  if (associations.length !== 211) {
    throw new Error(
      `Expected exactly 211 associations, received ${associations.length}`
    );
  }
  const ids = new Set(associations.map((association) => association.id));
  const ranks = new Set(
    associations.map((association) => association.fifaRank)
  );
  if (ids.size !== associations.length)
    throw new Error('Duplicate association identifiers');
  if (ranks.size !== associations.length)
    throw new Error('Duplicate FIFA rankings');
};

export const createTournament = (
  associations: readonly Association[],
  configuration: TournamentConfiguration = defaultConfiguration()
): Tournament => {
  validateAssociations(associations);
  const tournamentId = `owc-${configuration.competitionYear}-${hashString(
    configuration.randomSeed
  ).toString(36)}`;
  const entries = createEntries(associations, tournamentId);
  const allocation = allocatePreliminary(
    associations,
    tournamentId,
    configuration.competitionYear
  );
  const rounds = emptyRounds();
  const matches: Record<string, Match> = {};

  for (const match of allocation.matches) {
    matches[match.id] = match;
    rounds.PRELIMINARY.push(match.id);
  }

  for (const round of ROUND_SEQUENCE.slice(1)) {
    const calendar = ROUND_CALENDAR[round];
    for (let number = 1; number <= calendar.fixtures; number += 1) {
      const match = createMatch(
        tournamentId,
        configuration.competitionYear,
        round,
        number
      );
      matches[match.id] = match;
      rounds[round].push(match.id);
    }
  }

  const core: TournamentCore = {
    id: tournamentId,
    name: 'FIFA Open World Cup Simulator',
    edition: configuration.edition,
    competitionYear: configuration.competitionYear,
    rankingSnapshotDate: RANKING_SNAPSHOT_DATE,
    randomSeed: configuration.randomSeed,
    configuration,
    status: 'SCHEDULED',
    currentRound: 'PRELIMINARY',
    entries,
    matches,
    rounds,
    preliminaryGroups: allocation.groups,
  };
  return { ...core, roundSnapshots: {} };
};

export const ratingsFor = (association: Association): TeamRatings => {
  const rankStrength = 96 - ((association.fifaRank - 1) / 210) * 38;
  const pointsStrength = 58 + ((association.totalPoints - 700) / 1320) * 38;
  const overall = clamp(rankStrength * 0.45 + pointsStrength * 0.55, 52, 97);
  const variance = (hashString(association.id) % 9) - 4;
  return {
    overall,
    attack: clamp(overall + variance * 0.7, 48, 99),
    defense: clamp(overall - variance * 0.45, 48, 99),
    goalkeeper: clamp(
      overall + ((hashString(`${association.id}-gk`) % 7) - 3),
      48,
      99
    ),
  };
};

interface MatchResult {
  homeScore: number;
  awayScore: number;
  extraTimeHomeScore?: number;
  extraTimeAwayScore?: number;
  penaltyHomeScore?: number;
  penaltyAwayScore?: number;
  winnerSide: 'HOME' | 'AWAY';
  decidedBy: 'REGULATION' | 'EXTRA_TIME' | 'PENALTIES';
  statistics: NonNullable<Match['statistics']>;
  simulation: NonNullable<Match['simulation']>;
}

const simulatePenalties = (
  homeGoalkeeper: number,
  awayGoalkeeper: number,
  rng: () => number
): { home: number; away: number } => {
  const homeChance = clamp(
    0.73 + (awayGoalkeeper - homeGoalkeeper) / 400,
    0.66,
    0.8
  );
  const awayChance = clamp(
    0.73 + (homeGoalkeeper - awayGoalkeeper) / 400,
    0.66,
    0.8
  );
  let home = 0;
  let away = 0;
  for (let kick = 0; kick < 5; kick += 1) {
    if (rng() < homeChance) home += 1;
    if (rng() < awayChance) away += 1;
    const remaining = 4 - kick;
    if (home > away + remaining + 1 || away > home + remaining + 1) break;
  }
  while (home === away) {
    if (rng() < homeChance) home += 1;
    if (rng() < awayChance) away += 1;
  }
  return { home, away };
};

export const simulateFootballMatch = (
  home: Association,
  away: Association,
  settings: SimulationSettings,
  seed: string,
  neutralVenue = false
): MatchResult => {
  const rng = createRng(seed);
  const homeRatings = ratingsFor(home);
  const awayRatings = ratingsFor(away);
  const upsetDivisor =
    settings.upsetFrequency === 'HIGH'
      ? 38
      : settings.upsetFrequency === 'LOW'
        ? 17
        : 25;
  const baseGoals =
    settings.realism === 'SIMPLE'
      ? 1.42
      : settings.realism === 'ADVANCED'
        ? 1.27
        : 1.34;
  const homeBoost = neutralVenue
    ? 0
    : settings.homeAdvantage === 'STRONG'
      ? 0.42
      : settings.homeAdvantage === 'NORMAL'
        ? 0.27
        : 0;
  const homeForm = settings.teamForm ? (rng() - 0.5) * 0.18 : 0;
  const awayForm = settings.teamForm ? (rng() - 0.5) * 0.18 : 0;
  const homeExpected = clamp(
    baseGoals *
      Math.exp(
        (homeRatings.attack - awayRatings.defense) / upsetDivisor +
          homeBoost +
          homeForm
      ),
    0.12,
    5.2
  );
  const awayExpected = clamp(
    baseGoals *
      Math.exp(
        (awayRatings.attack - homeRatings.defense) / upsetDivisor + awayForm
      ),
    0.1,
    5
  );
  let homeScore = poisson(homeExpected, rng);
  let awayScore = poisson(awayExpected, rng);
  let extraTimeHomeScore: number | undefined;
  let extraTimeAwayScore: number | undefined;
  let penaltyHomeScore: number | undefined;
  let penaltyAwayScore: number | undefined;
  let decidedBy: MatchResult['decidedBy'] = 'REGULATION';

  if (homeScore === awayScore && settings.extraTime) {
    extraTimeHomeScore = poisson(homeExpected * 0.34, rng);
    extraTimeAwayScore = poisson(awayExpected * 0.34, rng);
    homeScore += extraTimeHomeScore;
    awayScore += extraTimeAwayScore;
    if (homeScore !== awayScore) decidedBy = 'EXTRA_TIME';
  }

  if (homeScore === awayScore && settings.penalties) {
    const penalties = simulatePenalties(
      homeRatings.goalkeeper,
      awayRatings.goalkeeper,
      rng
    );
    penaltyHomeScore = penalties.home;
    penaltyAwayScore = penalties.away;
    decidedBy = 'PENALTIES';
  }

  if (
    homeScore === awayScore &&
    (penaltyHomeScore === undefined ||
      penaltyAwayScore === undefined ||
      penaltyHomeScore === penaltyAwayScore)
  ) {
    // Impossible with penalties enabled, but keeps every invocation decisive even
    // if a future configuration disables both tie-breaking mechanisms.
    if (rng() < 0.5) homeScore += 1;
    else awayScore += 1;
    decidedBy = 'EXTRA_TIME';
  }

  let winnerSide: 'HOME' | 'AWAY';
  if (penaltyHomeScore !== undefined && penaltyAwayScore !== undefined) {
    winnerSide = penaltyHomeScore > penaltyAwayScore ? 'HOME' : 'AWAY';
  } else {
    winnerSide = homeScore > awayScore ? 'HOME' : 'AWAY';
  }
  const winner = winnerSide === 'HOME' ? home : away;
  const loser = winnerSide === 'HOME' ? away : home;
  const possessionHome = clamp(
    Math.round(
      50 +
        (homeRatings.overall - awayRatings.overall) * 0.35 +
        (rng() - 0.5) * 12
    ),
    28,
    72
  );
  const shotsHome = Math.max(
    1,
    homeScore * 2 + Math.round(homeExpected * 3 + rng() * 5)
  );
  const shotsAway = Math.max(
    1,
    awayScore * 2 + Math.round(awayExpected * 3 + rng() * 5)
  );

  return {
    homeScore,
    awayScore,
    extraTimeHomeScore,
    extraTimeAwayScore,
    penaltyHomeScore,
    penaltyAwayScore,
    winnerSide,
    decidedBy,
    statistics: {
      possessionHome,
      possessionAway: 100 - possessionHome,
      shotsHome,
      shotsAway,
      shotsOnTargetHome: Math.max(
        homeScore,
        Math.round(shotsHome * (0.3 + rng() * 0.2))
      ),
      shotsOnTargetAway: Math.max(
        awayScore,
        Math.round(shotsAway * (0.3 + rng() * 0.2))
      ),
      expectedGoalsHome: Number(homeExpected.toFixed(2)),
      expectedGoalsAway: Number(awayExpected.toFixed(2)),
    },
    simulation: {
      seed,
      upset: winner.fifaRank > loser.fifaRank,
      rankingGap: Math.abs(winner.fifaRank - loser.fifaRank),
      homeExpectedGoals: Number(homeExpected.toFixed(3)),
      awayExpectedGoals: Number(awayExpected.toFixed(3)),
    },
  };
};

const snapshotCore = (state: Tournament): TournamentCore => ({
  id: state.id,
  name: state.name,
  edition: state.edition,
  competitionYear: state.competitionYear,
  rankingSnapshotDate: state.rankingSnapshotDate,
  randomSeed: state.randomSeed,
  configuration: structuredClone(state.configuration),
  status: state.status,
  currentRound: state.currentRound,
  entries: structuredClone(state.entries),
  matches: structuredClone(state.matches),
  rounds: structuredClone(state.rounds),
  preliminaryGroups: structuredClone(state.preliminaryGroups),
  championEntryId: state.championEntryId,
});

const isRoundComplete = (state: Tournament, round: Round): boolean =>
  state.rounds[round].every((id) => state.matches[id]?.status === 'COMPLETED');

const roundHasParticipants = (state: Tournament, round: Round): boolean =>
  state.rounds[round].some((id) => {
    const match = state.matches[id];
    return Boolean(match?.homeEntryId && match.awayEntryId);
  });

const refreshTournamentStatus = (state: Tournament): void => {
  const activeRound = ROUND_SEQUENCE.find(
    (round) =>
      roundHasParticipants(state, round) && !isRoundComplete(state, round)
  );
  if (activeRound) {
    state.currentRound = activeRound;
    state.status = 'IN_PROGRESS';
    return;
  }
  state.currentRound = 'FINAL';
  state.status = state.championEntryId ? 'COMPLETED' : 'IN_PROGRESS';
};

const assignHomeAway = (match: Match, state: Tournament): void => {
  if (!match.firstEntryId || !match.secondEntryId) return;
  const first = state.entries[match.firstEntryId];
  const second = state.entries[match.secondEntryId];
  if (!first || !second) return;
  if (match.neutralVenue) {
    match.homeEntryId = match.firstEntryId;
    match.awayEntryId = match.secondEntryId;
    return;
  }
  const firstIsWorse = first.originalFifaRank > second.originalFifaRank;
  match.homeEntryId = firstIsWorse ? first.id : second.id;
  match.awayEntryId = firstIsWorse ? second.id : first.id;
};

const populateMainBracket = (state: Tournament): void => {
  const preliminaryWinners = state.rounds.PRELIMINARY.map((id) => {
    const winnerId = state.matches[id]?.winnerEntryId;
    if (!winnerId)
      throw new Error(
        'Cannot seed bracket before all preliminary matches finish'
      );
    return state.entries[winnerId];
  });
  const direct = Object.values(state.entries).filter(
    (entry) => entry.entryType === 'DIRECT'
  );
  const qualified = [...direct, ...preliminaryWinners].sort(
    (a, b) => a.originalFifaRank - b.originalFifaRank
  );
  if (qualified.length !== 128) {
    throw new Error(
      `Expected 128 qualified teams, received ${qualified.length}`
    );
  }
  const bySeed = new Map<number, string>();
  qualified.forEach((entry, index) => {
    entry.mainBracketSeed = index + 1;
    bySeed.set(index + 1, entry.id);
  });
  const placement = seededPositions(128);
  for (let number = 1; number <= 64; number += 1) {
    const id = matchId(state.id, 'ROUND_128', number);
    const match = state.matches[id];
    const firstSeed = placement[(number - 1) * 2];
    const secondSeed = placement[(number - 1) * 2 + 1];
    match.firstEntryId = bySeed.get(firstSeed);
    match.secondEntryId = bySeed.get(secondSeed);
    assignHomeAway(match, state);
  }
};

const nextRound = (round: Round): Round | undefined => {
  const index = ROUND_SEQUENCE.indexOf(round);
  return ROUND_SEQUENCE[index + 1];
};

const advanceWinner = (
  state: Tournament,
  match: Match,
  winnerEntryId: string
): void => {
  if (match.round === 'PRELIMINARY') return;
  if (match.round === 'FINAL') {
    state.championEntryId = winnerEntryId;
    state.entries[winnerEntryId].status = 'CHAMPION';
    return;
  }
  const targetRound = nextRound(match.round);
  if (!targetRound) return;
  const targetNumber = Math.ceil(match.matchNumber / 2);
  const target = state.matches[matchId(state.id, targetRound, targetNumber)];
  if (!target)
    throw new Error(`Missing target match ${targetRound}/${targetNumber}`);
  if (match.matchNumber % 2 === 1) target.firstEntryId = winnerEntryId;
  else target.secondEntryId = winnerEntryId;
  assignHomeAway(target, state);
};

const ensureRoundSnapshot = (
  input: Tournament,
  state: Tournament,
  round: Round
): void => {
  if (!input.roundSnapshots[round]) {
    state.roundSnapshots[round] = snapshotCore(input);
  }
};

const associationIndex = (
  associations: readonly Association[]
): Map<string, Association> =>
  new Map(associations.map((association) => [association.id, association]));

const simulateMatchInPlace = (
  state: Tournament,
  matchIdToSimulate: string,
  associationsById: Map<string, Association>
): void => {
  const match = state.matches[matchIdToSimulate];
  if (!match) throw new Error(`Unknown match ${matchIdToSimulate}`);
  if (match.status === 'COMPLETED') return;
  if (!match.homeEntryId || !match.awayEntryId) {
    throw new Error(`${match.label} does not have both participants yet`);
  }
  const homeEntry = state.entries[match.homeEntryId];
  const awayEntry = state.entries[match.awayEntryId];
  if (!homeEntry || !awayEntry) throw new Error('Match participant is missing');
  const homeAssociation = associationsById.get(homeEntry.associationId);
  const awayAssociation = associationsById.get(awayEntry.associationId);
  if (!homeAssociation || !awayAssociation) {
    throw new Error('Match participant is absent from the association dataset');
  }
  const result = simulateFootballMatch(
    homeAssociation,
    awayAssociation,
    state.configuration.settings,
    `${state.randomSeed}:${match.id}`,
    match.neutralVenue
  );
  match.status = 'COMPLETED';
  match.homeScore = result.homeScore;
  match.awayScore = result.awayScore;
  match.extraTimeHomeScore = result.extraTimeHomeScore;
  match.extraTimeAwayScore = result.extraTimeAwayScore;
  match.penaltyHomeScore = result.penaltyHomeScore;
  match.penaltyAwayScore = result.penaltyAwayScore;
  match.decidedBy = result.decidedBy;
  match.statistics = result.statistics;
  match.simulation = result.simulation;
  const winnerEntryId =
    result.winnerSide === 'HOME' ? match.homeEntryId : match.awayEntryId;
  const loserEntryId =
    result.winnerSide === 'HOME' ? match.awayEntryId : match.homeEntryId;
  match.winnerEntryId = winnerEntryId;
  state.entries[winnerEntryId].status =
    match.round === 'FINAL' ? 'CHAMPION' : 'ACTIVE';
  state.entries[loserEntryId].status = 'ELIMINATED';
  state.entries[loserEntryId].eliminatedInRound = match.round;
  advanceWinner(state, match, winnerEntryId);
  if (match.round === 'PRELIMINARY' && isRoundComplete(state, 'PRELIMINARY')) {
    populateMainBracket(state);
  }
  refreshTournamentStatus(state);
};

export const simulateMatch = (
  input: Tournament,
  matchIdToSimulate: string,
  associations: readonly Association[]
): Tournament => {
  const state = structuredClone(input);
  const match = state.matches[matchIdToSimulate];
  if (match && match.status !== 'COMPLETED') {
    ensureRoundSnapshot(input, state, match.round);
  }
  simulateMatchInPlace(
    state,
    matchIdToSimulate,
    associationIndex(associations)
  );
  return state;
};

export const simulateRound = (
  input: Tournament,
  associations: readonly Association[],
  round = input.currentRound
): Tournament => {
  let state = input;
  for (const id of input.rounds[round]) {
    if (state.matches[id]?.status !== 'COMPLETED') {
      state = simulateMatch(state, id, associations);
    }
  }
  return state;
};

export const simulateWholeTournament = (
  input: Tournament,
  associations: readonly Association[]
): Tournament => {
  let state = input;
  for (const round of ROUND_SEQUENCE) {
    state = simulateRound(state, associations, round);
  }
  return state;
};

export const simulateTournamentInPlace = (
  state: Tournament,
  associations: readonly Association[]
): Tournament => {
  const associationsById = associationIndex(associations);
  for (const round of ROUND_SEQUENCE) {
    for (const id of state.rounds[round]) {
      simulateMatchInPlace(state, id, associationsById);
    }
  }
  return state;
};

export const resetRound = (input: Tournament, round: Round): Tournament => {
  const snapshot = input.roundSnapshots[round];
  if (!snapshot)
    throw new Error(`No simulation snapshot exists for ${ROUND_LABELS[round]}`);
  const roundIndex = ROUND_SEQUENCE.indexOf(round);
  const snapshots = Object.fromEntries(
    Object.entries(input.roundSnapshots).filter(
      ([key]) => ROUND_SEQUENCE.indexOf(key as Round) < roundIndex
    )
  ) as Partial<Record<Round, TournamentCore>>;
  return { ...structuredClone(snapshot), roundSnapshots: snapshots };
};

export const resetTournament = (
  input: Tournament,
  associations: readonly Association[],
  randomSeed = input.randomSeed
): Tournament =>
  createTournament(associations, {
    ...input.configuration,
    randomSeed,
  });

export const postponeMatch = (
  input: Tournament,
  matchIdToPostpone: string
): Tournament => {
  const state = structuredClone(input);
  const match = state.matches[matchIdToPostpone];
  if (!match) throw new Error(`Unknown match ${matchIdToPostpone}`);
  if (match.status === 'COMPLETED')
    throw new Error('Cannot postpone a completed match');
  match.status = 'POSTPONED';
  const date = new Date(match.scheduledDate);
  date.setUTCDate(date.getUTCDate() + 7);
  match.scheduledDate = date.toISOString();
  return state;
};

export const resumePostponedMatch = (
  input: Tournament,
  matchIdToResume: string
): Tournament => {
  const state = structuredClone(input);
  const match = state.matches[matchIdToResume];
  if (!match) throw new Error(`Unknown match ${matchIdToResume}`);
  if (match.status === 'POSTPONED') match.status = 'SCHEDULED';
  return state;
};

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  counts: {
    associations: number;
    preliminaryEntrants: number;
    directQualifiers: number;
    preliminaryMatches: number;
    knockoutMatches: number;
    totalMatches: number;
    champion: number;
    eliminated: number;
  };
}

export const validateTournament = (state: Tournament): ValidationResult => {
  const errors: string[] = [];
  const entries = Object.values(state.entries);
  const matches = Object.values(state.matches);
  const preliminaryEntrants = entries.filter(
    (entry) => entry.entryType === 'PRELIMINARY'
  ).length;
  const directQualifiers = entries.filter(
    (entry) => entry.entryType === 'DIRECT'
  ).length;
  const preliminaryMatches = state.rounds.PRELIMINARY.length;
  const knockoutMatches = ROUND_SEQUENCE.slice(1).reduce(
    (sum, round) => sum + state.rounds[round].length,
    0
  );
  const champion = entries.filter(
    (entry) => entry.status === 'CHAMPION'
  ).length;
  const eliminated = entries.filter(
    (entry) => entry.status === 'ELIMINATED'
  ).length;
  if (entries.length !== 211)
    errors.push('Tournament must contain exactly 211 entries');
  if (preliminaryEntrants !== 166)
    errors.push('Tournament must contain exactly 166 preliminary entrants');
  if (directQualifiers !== 45)
    errors.push('Tournament must contain exactly 45 direct qualifiers');
  if (preliminaryMatches !== 83)
    errors.push('Preliminary round must contain exactly 83 matches');
  const expectedFixtures: [Round, number][] = [
    ['ROUND_128', 64],
    ['ROUND_64', 32],
    ['ROUND_32', 16],
    ['ROUND_16', 8],
    ['QUARTER_FINALS', 4],
    ['SEMI_FINALS', 2],
    ['FINAL', 1],
  ];
  for (const [round, count] of expectedFixtures) {
    if (state.rounds[round].length !== count) {
      errors.push(
        `${ROUND_LABELS[round]} must contain exactly ${count} matches`
      );
    }
  }
  if (matches.length !== 210)
    errors.push('Tournament must contain exactly 210 matches');
  const firstRoundEntries = state.rounds.ROUND_128.flatMap((id) => {
    const match = state.matches[id];
    return [match.firstEntryId, match.secondEntryId].filter(
      (entryId): entryId is string => Boolean(entryId)
    );
  });
  if (
    firstRoundEntries.length === 128 &&
    new Set(firstRoundEntries).size !== 128
  ) {
    errors.push('Duplicate team in Round of 128 bracket');
  }
  if (state.status === 'COMPLETED') {
    if (champion !== 1)
      errors.push('Completed tournament must have exactly one champion');
    if (eliminated !== 210)
      errors.push('Completed tournament must eliminate exactly 210 teams');
    if (matches.some((match) => match.status !== 'COMPLETED')) {
      errors.push('Completed tournament contains an incomplete match');
    }
  }
  return {
    valid: errors.length === 0,
    errors,
    counts: {
      associations: entries.length,
      preliminaryEntrants,
      directQualifiers,
      preliminaryMatches,
      knockoutMatches,
      totalMatches: matches.length,
      champion,
      eliminated,
    },
  };
};
