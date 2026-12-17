import { describe, expect, it } from 'vitest';
import {
  allocatePreliminary,
  createTournament,
  defaultConfiguration,
  resetRound,
  ROUND_SEQUENCE,
  seededPositions,
  simulateFootballMatch,
  simulateMatch,
  simulateRound,
  simulateWholeTournament,
  validateTournament,
} from '../src/engine.js';
import { ASSOCIATIONS } from '../src/rankings.js';
import { computeStatistics } from '../src/statistics.js';

const configuration = () => defaultConfiguration(2026, 'engine-test-seed');

describe('tournament creation and validation', () => {
  it('creates a mathematically valid 211-team tournament shell', () => {
    const tournament = createTournament(ASSOCIATIONS, configuration());
    const validation = validateTournament(tournament);
    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);
    expect(validation.counts).toMatchObject({
      associations: 211,
      preliminaryEntrants: 166,
      directQualifiers: 45,
      preliminaryMatches: 83,
      knockoutMatches: 127,
      totalMatches: 210,
    });
  });

  it('allocates preliminary fixtures regionally with worse-ranked hosts', () => {
    const allocation = allocatePreliminary(
      ASSOCIATIONS,
      'test-tournament',
      2026
    );
    expect(allocation.matches).toHaveLength(83);
    expect(allocation.groups).toHaveLength(7);
    for (const match of allocation.matches) {
      const home = ASSOCIATIONS.find((team) => team.id === match.homeEntryId);
      const away = ASSOCIATIONS.find((team) => team.id === match.awayEntryId);
      expect(home).toBeDefined();
      expect(away).toBeDefined();
      expect(home?.fifaRank).toBeGreaterThan(away?.fifaRank ?? 0);
    }
  });

  it('uses a recursive seeded placement that separates top seeds', () => {
    const positions = seededPositions(128);
    expect(positions).toHaveLength(128);
    expect(new Set(positions).size).toBe(128);
    expect(positions[0]).toBe(1);
    const indexOf = (seed: number) => positions.indexOf(seed);
    expect(indexOf(1) < 64).toBe(true);
    expect(indexOf(2) >= 64).toBe(true);
    expect(indexOf(3) >= 64).toBe(true);
    expect(indexOf(4) < 64).toBe(true);
    const quarter = (seed: number) => Math.floor(indexOf(seed) / 32);
    expect(new Set([5, 6, 7, 8].map(quarter)).size).toBe(4);
  });
});

describe('match simulation and progression', () => {
  it('produces a complete valid tournament with one champion and 210 eliminated teams', () => {
    const initial = createTournament(ASSOCIATIONS, configuration());
    const completed = simulateWholeTournament(initial, ASSOCIATIONS);
    const validation = validateTournament(completed);
    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);
    expect(completed.status).toBe('COMPLETED');
    expect(validation.counts.champion).toBe(1);
    expect(validation.counts.eliminated).toBe(210);
    expect(
      Object.values(completed.matches).every(
        (match) => match.status === 'COMPLETED'
      )
    ).toBe(true);
  });

  it('compresses qualified teams into ordered main-bracket seeds', () => {
    let tournament = createTournament(ASSOCIATIONS, configuration());
    tournament = simulateRound(tournament, ASSOCIATIONS, 'PRELIMINARY');
    const qualified = Object.values(tournament.entries).filter(
      (entry) => entry.mainBracketSeed !== undefined
    );
    expect(qualified).toHaveLength(128);
    const seeds = qualified
      .map((entry) => entry.mainBracketSeed ?? 0)
      .sort((a, b) => a - b);
    expect(seeds).toEqual(Array.from({ length: 128 }, (_, index) => index + 1));
    const bySeed = [...qualified].sort(
      (a, b) => (a.mainBracketSeed ?? 0) - (b.mainBracketSeed ?? 0)
    );
    for (let index = 1; index < bySeed.length; index += 1) {
      expect(bySeed[index].originalFifaRank).toBeGreaterThan(
        bySeed[index - 1].originalFifaRank
      );
    }
  });

  it('is deterministic for the same random seed', () => {
    const first = simulateWholeTournament(
      createTournament(ASSOCIATIONS, configuration()),
      ASSOCIATIONS
    );
    const second = simulateWholeTournament(
      createTournament(ASSOCIATIONS, configuration()),
      ASSOCIATIONS
    );
    const results = (tournament: typeof first) =>
      Object.values(tournament.matches).map((match) => [
        match.id,
        match.homeScore,
        match.awayScore,
        match.penaltyHomeScore,
        match.penaltyAwayScore,
        match.winnerEntryId,
      ]);
    expect(results(first)).toEqual(results(second));
  });

  it('restores a round snapshot when resetting that round', () => {
    let tournament = createTournament(ASSOCIATIONS, configuration());
    const before = tournament;
    tournament = simulateMatch(
      tournament,
      tournament.rounds.PRELIMINARY[0],
      ASSOCIATIONS
    );
    expect(tournament.matches[tournament.rounds.PRELIMINARY[0]].status).toBe(
      'COMPLETED'
    );
    tournament = resetRound(tournament, 'PRELIMINARY');
    expect(tournament.matches[tournament.rounds.PRELIMINARY[0]].status).toBe(
      before.matches[before.rounds.PRELIMINARY[0]].status
    );
    expect(tournament.entries).toEqual(before.entries);
  });

  it('can decide drawn matches by penalties and records shootout statistics.js', () => {
    const strong = ASSOCIATIONS[0];
    const weak = ASSOCIATIONS[210];
    let decided = false;
    for (let index = 0; index < 100 && !decided; index += 1) {
      const result = simulateFootballMatch(
        strong,
        weak,
        {
          realism: 'BALANCED',
          upsetFrequency: 'HIGH',
          homeAdvantage: 'OFF',
          teamForm: false,
          extraTime: true,
          penalties: true,
        },
        `penalty-search-${index}`,
        true
      );
      if (result.decidedBy === 'PENALTIES') {
        decided = true;
        expect(result.penaltyHomeScore).not.toBe(result.penaltyAwayScore);
      }
    }
    expect(decided).toBe(true);
  });

  it('allows realistic lower-ranked winners instead of guaranteeing favorites', () => {
    const favorite = ASSOCIATIONS[0];
    const outsider = ASSOCIATIONS[210];
    let upset = false;
    for (let index = 0; index < 100 && !upset; index += 1) {
      const result = simulateFootballMatch(
        favorite,
        outsider,
        {
          realism: 'BALANCED',
          upsetFrequency: 'HIGH',
          homeAdvantage: 'STRONG',
          teamForm: true,
          extraTime: true,
          penalties: true,
        },
        `upset-search-${index}`
      );
      upset = result.winnerSide === 'AWAY';
    }
    expect(upset).toBe(true);
  });

  it('computes tournament statistics and upset records', () => {
    const completed = simulateWholeTournament(
      createTournament(ASSOCIATIONS, configuration()),
      ASSOCIATIONS
    );
    const statistics = computeStatistics(completed, ASSOCIATIONS);
    expect(statistics.completedMatches).toBe(210);
    expect(statistics.totalGoals).toBeGreaterThan(0);
    expect(statistics.homeWins + statistics.awayWins).toBe(210);
    expect(statistics.goalsByEntry.length).toBeGreaterThan(128);
    expect(ROUND_SEQUENCE).toContain(completed.currentRound);
  });
});
