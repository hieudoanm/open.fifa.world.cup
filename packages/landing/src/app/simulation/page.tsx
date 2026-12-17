import type { Metadata } from 'next';
import type { FC } from 'react';
import SimulationApp from './_components/SimulationApp';

export const metadata: Metadata = {
  title: 'Simulation',
  description:
    'Simulate a 211-team FIFA Open World Cup from regional preliminaries through a seeded 128-team knockout bracket.',
  alternates: { canonical: '/simulation' },
};

const SimulationPage: FC = () => <SimulationApp />;

export default SimulationPage;
