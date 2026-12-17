import type { Metadata } from 'next';
import Link from 'next/link';
import type { FC } from 'react';
import {
  PiArrowRight,
  PiCheckCircle,
  PiGitBranch,
  PiGlobe,
  PiPlay,
  PiShieldCheck,
  PiTrophy,
} from 'react-icons/pi';
import CTA from '@/components/landing/CTA';
import Features from '@/components/landing/Features';
import Hero from '@/components/landing/Hero';
import SectionHead from '@/components/landing/SectionHead';
import Terminal from '@/components/landing/Terminal';

export const metadata: Metadata = {
  title: 'Simulator',
  description:
    'Simulate a World Cup with all 211 FIFA associations — regional preliminaries, a seeded 128-team bracket, and 210 deterministic matches.',
  alternates: { canonical: '/' },
};

const REPO = 'https://github.com/hieudoanm/open.fifa.world.cup';

const StatusPanel: FC = () => (
  <div className="card border-base-300 bg-base-100 border p-6 shadow-sm">
    <div className="flex items-start justify-between gap-5">
      <div>
        <p className="text-base-content/50 m-0 text-xs font-semibold tracking-wide uppercase">
          Dataset status
        </p>
        <h2 className="text-base-content m-0 mt-2 text-2xl font-bold">
          Simulator live, data pipeline running
        </h2>
      </div>
      <div className="bg-base-200 text-base-content flex h-11 w-11 shrink-0 items-center justify-center rounded-xl">
        <PiTrophy className="h-6 w-6" aria-hidden="true" />
      </div>
    </div>
    <p className="text-base-content/60 mt-4 mb-0 text-sm leading-6">
      The simulator runs entirely in your browser on the frozen 2026-11-18 FIFA
      ranking. In parallel, the data pipeline scrapes the public FIFA API into
      versioned CSV/JSON releases for reuse.
    </p>
    <div className="border-base-300 mt-5 grid gap-3 border-t pt-5 sm:grid-cols-2">
      <div>
        <p className="text-base-content/50 m-0 text-xs">Format</p>
        <p className="text-base-content m-0 mt-1 font-bold tabular-nums">
          CSV + JSON
        </p>
      </div>
      <div>
        <p className="text-base-content/50 m-0 text-xs">Coverage</p>
        <p className="text-base-content m-0 mt-1 font-bold">All tournaments</p>
      </div>
    </div>
  </div>
);

const FormatSection: FC = () => (
  <section id="format" className="bg-base-200 py-20">
    <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-5 lg:grid-cols-[1fr_1fr]">
      <div>
        <SectionHead
          title="September to May, 210 matches"
          description="The competition calendar mirrors a real World Cup cycle — a long preliminary autumn, a month per knockout round, and a winter break before the knockouts resume."
        />
        <ul className="m-0 mt-6 flex list-none flex-col gap-3 p-0">
          {[
            '83 preliminary fixtures — seeds 46–211, paired regionally',
            '45 direct qualifiers join the winners as seeds 1–128',
            'Tennis-style placement: top seeds split across all four quarters',
            'Worse-ranked team hosts every match except the neutral final',
          ].map((item) => (
            <li key={item} className="flex items-start gap-3">
              <PiCheckCircle
                className="text-primary mt-0.5 h-5 w-5 shrink-0"
                aria-hidden="true"
              />
              <span className="text-base-content/70 text-sm">{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <Terminal
        lines={[
          '$ pnpm install',
          '$ pnpm --filter @open.fifa.world.cup/landing dev',
          '→ http://localhost:3000/open.fifa.world.cup/simulation/seed',
          '',
          '# or run the engine headlessly',
          '$ pnpm --filter @open.fifa.world.cup/landing test',
        ]}
      />
    </div>
  </section>
);

const SIM = '/simulation';
const SEED = '/simulation/seed';

const SIM_PAGES = [
  {
    title: 'Dashboard',
    body: 'Round progress, upcoming fixtures, recent results, upsets, and one-click round simulation.',
    href: SEED,
  },
  {
    title: 'Bracket',
    body: 'The full 128-team seeded draw in four navigable quarters, with fixed positions and live advancement.',
    href: `${SEED}#bracket`,
  },
  {
    title: 'Preliminary',
    body: '83 regional fixtures across six confederations plus cross-confederation play-offs.',
    href: `${SEED}#preliminary`,
  },
  {
    title: 'Teams',
    body: 'All 211 associations with frozen FIFA ranks, bracket seeds, entry routes, and live status.',
    href: `${SEED}#teams`,
  },
  {
    title: 'Match centre',
    body: 'Every fixture with scores, extra time, penalties, xG, and simulation provenance.',
    href: `${SEED}#matches`,
  },
  {
    title: 'Statistics',
    body: 'Goal leaders, biggest wins, upsets, confederation tallies, and seed survival.',
    href: `${SEED}#statistics`,
  },
];

const SimulatorSection: FC = () => (
  <section id="simulator" className="py-20">
    <div className="mx-auto w-full max-w-6xl px-5">
      <SectionHead
        title="FIFA Open World Cup Simulator"
        description="A deterministic tournament engine: 211 associations enter, 166 fight through regional preliminaries, and the 128 qualifiers meet in a tennis-style seeded bracket — September to May, 210 matches."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SIM_PAGES.map((page) => (
          <Link
            key={page.href}
            href={page.href}
            className="card border-base-300 bg-base-100 hover:border-primary/50 group border p-5 transition-colors">
            <h3 className="text-base-content m-0 flex items-center justify-between text-base font-bold">
              {page.title}
              <PiArrowRight
                className="text-primary h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100"
                aria-hidden="true"
              />
            </h3>
            <p className="text-base-content/60 mt-2 mb-0 text-sm leading-6">
              {page.body}
            </p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href={SIM} className="btn btn-primary">
          <PiPlay className="h-4 w-4" aria-hidden="true" />
          Open the simulator
        </Link>
        <span className="text-base-content/50 text-xs">
          Runs entirely in your browser — state persists in IndexedDB, export
          JSON/CSV anytime.
        </span>
      </div>
    </div>
  </section>
);

const Home: FC = () => (
  <main>
    <Hero
      title="Simulate a World Cup with all 211 teams."
      description="The FIFA Open World Cup Simulator pairs the frozen FIFA ranking with regional preliminaries and a seeded 128-team bracket — then plays all 210 matches with realistic goals, extra time, and penalties."
      primary={{ label: 'Open the simulator', href: SIM }}
      secondary={{ label: 'How it works', href: '#simulator' }}
      stats={[
        { value: '211', label: 'associations' },
        { value: '210', label: 'simulated matches' },
        { value: '128', label: 'bracket seeds' },
      ]}>
      <StatusPanel />
    </Hero>
    <SimulatorSection />
    <FormatSection />
    <Features
      title="A real tournament, not a bracket generator"
      description="The engine enforces the competition rules end to end — seeding, home advantage, extra time, and penalties — then proves every result is reproducible."
      features={[
        {
          title: 'Deterministic simulation',
          body: 'Every match rolls from a seeded RNG keyed to the tournament seed. Same seed, same champion — replay any edition exactly.',
          icon: PiGitBranch,
        },
        {
          title: 'Rankings never lie',
          body: 'The FIFA ranking is frozen at kickoff. Original rank and bracket seed stay separate, so upsets are measured honestly.',
          icon: PiShieldCheck,
        },
        {
          title: 'Runs anywhere',
          body: 'No API keys, no backend, no accounts. State persists in IndexedDB and exports to JSON/CSV from the browser.',
          icon: PiGlobe,
        },
      ]}
    />
    <CTA
      title="Play a full World Cup in your browser"
      description="Open the simulator, pick a seed, and simulate round by round — or let it play all 210 matches at once."
      primary={{
        label: 'Open the simulator',
        href: SIM,
      }}
      secondary={{
        label: 'View on GitHub',
        href: REPO,
        external: true,
      }}
    />
  </main>
);

export default Home;
