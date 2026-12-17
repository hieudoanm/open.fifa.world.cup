import type { Metadata } from 'next';
import type { FC } from 'react';
import MonteCarloView from '@/components/simulation/MonteCarloView';

export const metadata: Metadata = {
  title: 'Monte Carlo',
  description:
    'Run thousands of simulated FIFA Open World Cups and aggregate championship odds, confederation titles, and upsets.',
  alternates: { canonical: '/simulation/monte-carlo' },
};

const MonteCarloPage: FC = () => <MonteCarloView />;

export default MonteCarloPage;
