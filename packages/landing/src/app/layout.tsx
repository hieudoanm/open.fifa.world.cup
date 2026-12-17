import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import type { NavLink } from '@/components/molecules/Navbar';
import {
  BASE_PATH,
  GITHUB_URL,
  JSON_LD,
  OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
} from '@/lib/seo';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

const LOGO = `${BASE_PATH}/logo.svg`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: SITE_TITLE,
    template: `%s — ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'FIFA World Cup',
    'football',
    'soccer',
    'fixtures',
    'results',
    'standings',
    'squads',
    'open data',
  ],
  authors: [{ name: 'hieudoanm', url: GITHUB_URL }],
  creator: 'hieudoanm',
  publisher: 'hieudoanm',
  category: 'sports',
  alternates: { canonical: SITE_URL },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  formatDetection: { email: false, telephone: false, address: false },
  openGraph: {
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_US',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.svg`, type: 'image/svg+xml' },
      { url: `${BASE_PATH}/favicon.ico`, sizes: 'any' },
    ],
  },
  manifest: `${BASE_PATH}/manifest.webmanifest`,
};

const NAV_LINKS: NavLink[] = [
  { label: 'Simulator', href: '/simulation', icon: 'football' },
  { label: 'Blog', href: '/blog', icon: 'article' },
];

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="fifa-light"
    suppressHydrationWarning
    className={`scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}>
    <body className="bg-base-100 text-base-content m-0 leading-relaxed">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar logoSrc={LOGO} links={NAV_LINKS} githubUrl={GITHUB_URL} />
      {children}
      <Footer
        name="open.fifa.world.cup"
        tagline="open data for the FIFA World Cup"
        githubUrl={GITHUB_URL}
      />
    </body>
  </html>
);

export default RootLayout;
