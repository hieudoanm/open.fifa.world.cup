import type { Association, Match, Tournament } from './types.js';

export const exportTournamentJson = (tournament: Tournament): string =>
  JSON.stringify(tournament, null, 2);

const escapeCsv = (value: string | number | undefined): string => {
  const text = value === undefined ? '' : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

export const exportMatchesCsv = (
  tournament: Tournament,
  associations: readonly Association[]
): string => {
  const names = new Map(
    associations.map((association) => [association.id, association.name])
  );
  const rows = Object.values(tournament.matches)
    .sort(
      (a, b) =>
        a.scheduledDate.localeCompare(b.scheduledDate) ||
        a.matchNumber - b.matchNumber
    )
    .map((match: Match) =>
      [
        match.id,
        match.round,
        match.matchNumber,
        match.scheduledDate,
        names.get(match.homeEntryId ?? '') ?? '',
        names.get(match.awayEntryId ?? '') ?? '',
        match.homeScore,
        match.awayScore,
        match.penaltyHomeScore,
        match.penaltyAwayScore,
        names.get(match.winnerEntryId ?? '') ?? '',
        match.status,
      ]
        .map(escapeCsv)
        .join(',')
    );
  return [
    'id,round,match_number,scheduled_date,home,away,home_score,away_score,penalty_home,penalty_away,winner,status',
    ...rows,
  ].join('\n');
};
