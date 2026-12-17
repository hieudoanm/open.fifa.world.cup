import { seededPositions } from './engine.js';
import type { Match, Round, Tournament } from './types.js';

export const KNOCKOUT_ROUNDS: readonly Round[] = [
  'ROUND_128',
  'ROUND_64',
  'ROUND_32',
  'ROUND_16',
  'QUARTER_FINALS',
  'SEMI_FINALS',
  'FINAL',
] as const;

export interface LeafRange {
  start: number;
  end: number;
}

/**
 * Each knockout match owns a contiguous block of bracket leaf positions.
 * R128 match n covers leaves 2n..2n+1 (0-based), R64 covers 4, … the final
 * covers all 128. Leaf index follows the seeded placement order produced by
 * `seededPositions(128)`, so top seeds land in opposite halves.
 */
export const leafRangeFor = (round: Round, matchNumber: number): LeafRange => {
  const roundIndex = KNOCKOUT_ROUNDS.indexOf(round);
  if (roundIndex === -1) return { start: 0, end: 0 };
  // i=0 (R128): 64 matches × 2 leaves; i=6 (final): 1 match × 128 leaves.
  const span = 2 ** (roundIndex + 1);
  return { start: (matchNumber - 1) * span, end: matchNumber * span - 1 };
};

/** Ordered knockout matches for a round with their bracket geometry. */
export interface PositionedMatch {
  match: Match;
  leafStart: number;
  leafEnd: number;
}

export const positionedMatches = (
  tournament: Tournament,
  round: Round
): PositionedMatch[] =>
  tournament.rounds[round]
    .map((id) => tournament.matches[id])
    .filter((match): match is Match => Boolean(match))
    .map((match) => {
      const range = leafRangeFor(round, match.matchNumber);
      return { match, leafStart: range.start, leafEnd: range.end };
    })
    .sort((a, b) => a.leafStart - b.leafStart);

export type Quarter = 1 | 2 | 3 | 4 | 'FULL';

export const QUARTER_RANGES: Record<Exclude<Quarter, 'FULL'>, LeafRange> = {
  1: { start: 0, end: 31 },
  2: { start: 32, end: 63 },
  3: { start: 64, end: 95 },
  4: { start: 96, end: 127 },
};

export const quarterRange = (quarter: Quarter): LeafRange =>
  quarter === 'FULL' ? { start: 0, end: 127 } : QUARTER_RANGES[quarter];

/** Matches in `round` whose leaf range intersects the visible window. */
export const matchesInWindow = (
  tournament: Tournament,
  round: Round,
  window: LeafRange
): PositionedMatch[] =>
  positionedMatches(tournament, round).filter(
    (entry) => entry.leafEnd >= window.start && entry.leafStart <= window.end
  );

/**
 * Bracket leaf order: seed s sits at index `seededPositions(128)[s-1] - 1`.
 * Returns seed → leaf index for labelling positions inside R128 cards.
 */
export const seedToLeafIndex = (): Map<number, number> => {
  const positions = seededPositions(128);
  const map = new Map<number, number>();
  positions.forEach((seed, index) => map.set(seed, index));
  return map;
};

/** Winner's next-round match id (mirror of engine.advanceWinner). */
export const nextMatchIdFor = (
  tournamentId: string,
  match: Match
): string | undefined => {
  const order: Round[] = [...KNOCKOUT_ROUNDS];
  const index = order.indexOf(match.round);
  if (index === -1 || index === order.length - 1) return undefined;
  const targetRound = order[index + 1];
  const targetNumber = Math.ceil(match.matchNumber / 2);
  return `${tournamentId}-${targetRound}-${String(targetNumber).padStart(3, '0')}`;
};
