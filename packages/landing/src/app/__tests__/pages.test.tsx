import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import HubPage from '../simulation/page';
import MonteCarloPage from '../simulation/monte-carlo/page';
import SeedPage from '../simulation/seed/page';
import BlogPage from '../blog/page';
import PostPage, {
  generateMetadata,
  generateStaticParams,
} from '../blog/[slug]/page';

describe('simulation pages', () => {
  it('renders the simulation hub with links to both modes', () => {
    render(<HubPage />);
    expect(
      screen.getByRole('heading', { name: /Choose how to simulate/ })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /Seeded simulation/ })
    ).toHaveAttribute('href', '/simulation/seed');
    expect(screen.getByRole('link', { name: /Monte Carlo/ })).toHaveAttribute(
      'href',
      '/simulation/monte-carlo'
    );
  });

  it('renders the seeded simulator page', () => {
    render(<SeedPage />);
    expect(
      screen.getByRole('heading', { name: /FIFA Open World Cup Simulator/ })
    ).toBeInTheDocument();
  });

  it('renders the Monte Carlo page', () => {
    render(<MonteCarloPage />);
    expect(
      screen.getByRole('button', { name: /Run Monte Carlo/ })
    ).toBeInTheDocument();
    expect(screen.getByText('No results yet')).toBeInTheDocument();
  });
});

describe('blog pages', () => {
  it('renders the blog index with posts', () => {
    render(<BlogPage />);
    expect(screen.getByRole('heading', { name: 'Blog' })).toBeInTheDocument();
  });

  it('generates static params for every post', () => {
    const params = generateStaticParams();
    expect(params.length).toBeGreaterThanOrEqual(2);
    expect(params.map((entry) => entry.slug)).toContain(
      'how-the-simulation-works'
    );
  });

  it('generates metadata for a known and an unknown slug', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: 'how-the-simulation-works' }),
    });
    expect(meta.title).toBe('How the simulation works');
    expect(meta.alternates?.canonical).toBe('/blog/how-the-simulation-works/');

    const missing = await generateMetadata({
      params: Promise.resolve({ slug: 'does-not-exist' }),
    });
    expect(missing).toEqual({});
  });

  it('calls notFound for an unknown slug', async () => {
    await expect(
      PostPage({ params: Promise.resolve({ slug: 'does-not-exist' }) })
    ).rejects.toThrow();
  });

  it('renders a blog post', async () => {
    const element = await PostPage({
      params: Promise.resolve({ slug: 'how-the-simulation-works' }),
    });
    render(element);
    expect(
      screen.getAllByRole('heading', { name: 'How the simulation works' })
        .length
    ).toBeGreaterThan(0);
  });
});
