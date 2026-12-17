import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Home from '../page';

describe('Home page', () => {
  it('renders the hero with dataset status and stats', () => {
    render(<Home />);
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Simulate a World Cup with all 211 teams.',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText('Simulator live, data pipeline running')
    ).toBeInTheDocument();
    expect(screen.getByText('211')).toBeInTheDocument();
    expect(screen.getByText('210')).toBeInTheDocument();
    expect(screen.getByText('128')).toBeInTheDocument();
  });

  it('renders the simulator view cards', () => {
    render(<Home />);
    for (const title of [
      'Dashboard',
      'Bracket',
      'Preliminary',
      'Teams',
      'Match centre',
      'Statistics',
    ]) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
    expect(
      screen.getAllByRole('link', { name: /Open the simulator/ }).length
    ).toBeGreaterThanOrEqual(1);
  });

  it('deep-links simulator cards to app tabs', () => {
    render(<Home />);
    expect(screen.getByRole('link', { name: /Bracket/ })).toHaveAttribute(
      'href',
      '/simulation/seed#bracket'
    );
    expect(screen.getByRole('link', { name: /Statistics/ })).toHaveAttribute(
      'href',
      '/simulation/seed#statistics'
    );
  });

  it('renders the format section and terminal commands', () => {
    const { container } = render(<Home />);
    expect(
      screen.getByRole('heading', { name: 'September to May, 210 matches' })
    ).toBeInTheDocument();
    expect(screen.getByText(/83 preliminary fixtures/)).toBeInTheDocument();
    expect(container.textContent).toContain('pnpm --filter');
  });

  it('renders features and the closing CTA', () => {
    render(<Home />);
    expect(
      screen.getByRole('heading', {
        name: 'A real tournament, not a bracket generator',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Play a full World Cup in your browser',
      })
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'View on GitHub' }).length
    ).toBeGreaterThanOrEqual(1);
  });
});
