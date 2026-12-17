import type {
  Association,
  Tournament,
  TournamentStatistics,
  Upset,
} from './types.js';

export const computeStatistics = (
  tournament: Tournament,
  associations: readonly Association[]
): TournamentStatistics => {
  const associationById = new Map(
    associations.map((association) => [association.id, association])
  );
  const completed = Object.values(tournament.matches).filter(
    (match) => match.status === 'COMPLETED' && match.winnerEntryId
  );
  const upsets: Upset[] = [];
  const goalMap = new Map<
    string,
    {
      entryId: string;
      scored: number;
      conceded: number;
      wins: number;
      losses: number;
    }
  >();
  const confederationWins: Record<string, number> = {};
  const biggestWins: TournamentStatistics['biggestWins'] = [];
  let totalGoals = 0;
  let homeWins = 0;
  let awayWins = 0;
  let penaltyShootouts = 0;
  let extraTimeMatches = 0;

  const ensureGoal = (entryId: string) => {
    const current = goalMap.get(entryId) ?? {
      entryId,
      scored: 0,
      conceded: 0,
      wins: 0,
      losses: 0,
    };
    goalMap.set(entryId, current);
    return current;
  };

  for (const match of completed) {
    if (
      match.homeScore === undefined ||
      match.awayScore === undefined ||
      !match.homeEntryId ||
      !match.awayEntryId ||
      !match.winnerEntryId
    ) {
      continue;
    }
    const loserEntryId =
      match.winnerEntryId === match.homeEntryId
        ? match.awayEntryId
        : match.homeEntryId;
    const winner = tournament.entries[match.winnerEntryId];
    const loser = tournament.entries[loserEntryId];
    totalGoals += match.homeScore + match.awayScore;
    if (match.winnerEntryId === match.homeEntryId) homeWins += 1;
    else awayWins += 1;
    if (match.decidedBy === 'PENALTIES') penaltyShootouts += 1;
    if (match.decidedBy === 'EXTRA_TIME') extraTimeMatches += 1;

    const homeGoals = ensureGoal(match.homeEntryId);
    const awayGoals = ensureGoal(match.awayEntryId);
    homeGoals.scored += match.homeScore;
    homeGoals.conceded += match.awayScore;
    awayGoals.scored += match.awayScore;
    awayGoals.conceded += match.homeScore;
    ensureGoal(match.winnerEntryId).wins += 1;
    ensureGoal(loserEntryId).losses += 1;

    const winnerAssociation = associationById.get(winner.associationId);
    if (winnerAssociation) {
      confederationWins[winnerAssociation.confederation] =
        (confederationWins[winnerAssociation.confederation] ?? 0) + 1;
    }
    if (winner.originalFifaRank > loser.originalFifaRank) {
      upsets.push({
        matchId: match.id,
        round: match.round,
        winnerEntryId: winner.id,
        loserEntryId: loser.id,
        winnerRank: winner.originalFifaRank,
        loserRank: loser.originalFifaRank,
        rankingGap: winner.originalFifaRank - loser.originalFifaRank,
      });
    }
    const winnerScore = Math.max(match.homeScore, match.awayScore);
    const loserScore = Math.min(match.homeScore, match.awayScore);
    biggestWins.push({
      matchId: match.id,
      winnerEntryId: match.winnerEntryId,
      loserEntryId,
      margin: winnerScore - loserScore,
      score: `${winnerScore}–${loserScore}`,
    });
  }

  const active = Object.values(tournament.entries).filter(
    (entry) =>
      entry.status !== 'ELIMINATED' && entry.mainBracketSeed !== undefined
  );
  const preliminaryQualifiersByRound: Record<string, number> = {};
  for (const entry of Object.values(tournament.entries)) {
    if (entry.entryType !== 'PRELIMINARY') continue;
    const reached =
      entry.eliminatedInRound ??
      (entry.status === 'CHAMPION' ? 'CHAMPION' : tournament.currentRound);
    preliminaryQualifiersByRound[reached] =
      (preliminaryQualifiersByRound[reached] ?? 0) + 1;
  }

  return {
    completedMatches: completed.length,
    totalGoals,
    averageGoalsPerMatch: completed.length ? totalGoals / completed.length : 0,
    homeWins,
    awayWins,
    penaltyShootouts,
    extraTimeMatches,
    biggestWins: biggestWins.sort((a, b) => b.margin - a.margin).slice(0, 8),
    upsets: upsets.sort((a, b) => b.rankingGap - a.rankingGap),
    goalsByEntry: [...goalMap.values()].sort((a, b) => b.scored - a.scored),
    confederationWins,
    seedSurvival: {
      top10: active.filter((entry) => (entry.mainBracketSeed ?? 129) <= 10)
        .length,
      top20: active.filter((entry) => (entry.mainBracketSeed ?? 129) <= 20)
        .length,
      top50: active.filter((entry) => (entry.mainBracketSeed ?? 129) <= 50)
        .length,
    },
    preliminaryQualifiersByRound,
  };
};
