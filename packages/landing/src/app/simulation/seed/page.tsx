import type { Metadata } from 'next';
import type { FC } from 'react';
import SimulationApp from '@/components/simulation/SimulationApp';

export const metadata: Metadata = {
  title: 'Seeded Simulation',
  description:
    'Simulate a 211-team FIFA Open World Cup from regional preliminaries through a seeded 128-team knockout bracket.',
  alternates: { canonical: '/simulation/seed' },
};

const SimulationPage: FC = () => <SimulationApp />;

export default SimulationPage;
