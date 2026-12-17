import type { FC } from 'react';
import type {
  Association,
  Match,
  TournamentEntry,
} from '@open.fifa.world.cup/simulation';

export const associationMap = (
  associations: readonly Association[]
): Map<string, Association> =>
  new Map(associations.map((association) => [association.id, association]));

interface FlagProps {
  association?: Association;
  size?: 'sm' | 'md';
}

export const Flag: FC<FlagProps> = ({ association, size = 'sm' }) => {
  const dimension = size === 'sm' ? 'h-5 w-7' : 'h-7 w-10';
  if (!association) {
    return (
      <span
        className={`${dimension} border-base-300 bg-base-200 inline-block shrink-0 rounded-sm border`}
        aria-hidden="true"
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- FIFA-hosted flag assets
    <img
      src={association.flagUrl}
      alt={`${association.name} flag`}
      width={28}
      height={20}
      loading="lazy"
      className={`${dimension} border-base-300 shrink-0 rounded-sm border object-cover`}
    />
  );
};

interface TeamNameProps {
  association?: Association;
  entry?: TournamentEntry;
  emphasize?: boolean;
  onClick?: () => void;
}

export const TeamName: FC<TeamNameProps> = ({
  association,
  entry,
  emphasize = false,
  onClick,
}) => {
  const content = (
    <>
      <Flag association={association} />
      <span className="min-w-0 flex-1 truncate text-left">
        {association?.name ?? 'To be decided'}
      </span>
      {entry?.mainBracketSeed ? (
        <span className="text-base-content/45 shrink-0 text-[10px] tabular-nums">
          {entry.mainBracketSeed}
        </span>
      ) : entry ? (
        <span className="text-base-content/45 shrink-0 text-[10px] tabular-nums">
          R{entry.originalFifaRank}
        </span>
      ) : null}
    </>
  );
  const className = `flex min-w-0 flex-1 items-center gap-2 text-xs ${
    emphasize ? 'text-base-content font-bold' : 'text-base-content/70'
  }`;
  if (!onClick) return <span className={className}>{content}</span>;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} hover:text-primary`}>
      {content}
    </button>
  );
};

export const matchScore = (match: Match): string => {
  if (match.homeScore === undefined || match.awayScore === undefined)
    return '—';
  const penalties =
    match.penaltyHomeScore !== undefined && match.penaltyAwayScore !== undefined
      ? ` (${match.penaltyHomeScore}–${match.penaltyAwayScore}p)`
      : '';
  return `${match.homeScore}–${match.awayScore}${penalties}`;
};

export const shortDate = (iso: string): string =>
  new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(iso));

export const cx = (...parts: Array<string | false | undefined>): string =>
  parts.filter(Boolean).join(' ');
