import type { MetadataRoute } from 'next';
import { getPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

const ROUTES = [
  'simulation',
  'simulation/seed',
  'simulation/monte-carlo',
  'blog',
];

const sitemap = (): MetadataRoute.Sitemap => [
  {
    url: SITE_URL,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 1,
  },
  ...ROUTES.map((route) => ({
    url: `${SITE_URL}${route}/`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  })),
  ...getPosts().map((post) => ({
    url: `${SITE_URL}blog/${post.slug}/`,
    lastModified: post.date ? new Date(post.date) : new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  })),
];

export default sitemap;
