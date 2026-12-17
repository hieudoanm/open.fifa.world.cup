import { describe, expect, it } from 'vitest';
import {
  KNOCKOUT_ROUNDS,
  leafRangeFor,
  matchesInWindow,
  quarterRange,
  seedToLeafIndex,
} from '../src/bracket.js';
import { seededPositions } from '../src/engine.js';
import { ASSOCIATIONS } from '../src/rankings.js';
import { createTournament, defaultConfiguration } from '../src/engine.js';

describe('bracket geometry', () => {
  it('covers all 128 leaf slots across rounds without overlap', () => {
    const tournament = createTournament(
      ASSOCIATIONS,
      defaultConfiguration(2026, 'test-seed')
    );
    for (const round of KNOCKOUT_ROUNDS) {
      const ranges = tournament.rounds[round].map((id) => {
        const match = tournament.matches[id];
        return leafRangeFor(round, match.matchNumber);
      });
      const sorted = [...ranges].sort((a, b) => a.start - b.start);
      sorted.forEach((range, index) => {
        expect(range.start).toBe(index === 0 ? 0 : sorted[index - 1].end + 1);
      });
      expect(sorted[sorted.length - 1].end).toBe(127);
    }
  });

  it('quarter windows partition the bracket.js', () => {
    expect(quarterRange(1)).toEqual({ start: 0, end: 31 });
    expect(quarterRange(4)).toEqual({ start: 96, end: 127 });
    expect(quarterRange('FULL')).toEqual({ start: 0, end: 127 });
  });

  it('maps seeds to distinct leaf positions', () => {
    const map = seedToLeafIndex();
    expect(map.size).toBe(128);
    expect(new Set(map.values()).size).toBe(128);
    // Seeds 1 and 2 must land in opposite halves.
    expect((map.get(1) ?? 0) < 64).not.toBe((map.get(2) ?? 0) < 64);
    expect(seededPositions(128)[0]).toBe(1);
  });
});

describe('matchesInWindow', () => {
  it('returns only matches overlapping the quarter', () => {
    const tournament = createTournament(
      ASSOCIATIONS,
      defaultConfiguration(2026, 'test-seed')
    );
    const q1 = matchesInWindow(tournament, 'ROUND_128', quarterRange(1));
    expect(q1.length).toBe(16); // 64 R128 matches / 4 quarters
    const final = matchesInWindow(tournament, 'FINAL', quarterRange(1));
    expect(final.length).toBe(1); // the final spans the whole bracket
  });
});
