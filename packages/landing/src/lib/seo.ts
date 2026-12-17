export const SITE_NAME = 'open.fifa.world.cup';
export const SITE_TITLE = 'open.fifa.world.cup — FIFA Open World Cup Simulator';
export const SITE_URL = 'https://hieudoanm.github.io/open.fifa.world.cup/';
export const BASE_PATH =
  process.env.NODE_ENV === 'production' ? '/open.fifa.world.cup' : '';
export const GITHUB_URL = 'https://github.com/hieudoanm/open.fifa.world.cup';

export const SITE_DESCRIPTION =
  'Simulate the FIFA Open World Cup: all 211 associations, regional preliminaries, a frozen-ranking seeded 128-team bracket, and 210 deterministic matches — plus open FIFA World Cup data.';

export const OG_IMAGE = {
  url: `${SITE_URL}og.png`,
  width: 1200,
  height: 630,
  alt: 'open.fifa.world.cup — open FIFA World Cup data social card',
};

export const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}#website`,
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
    },
    {
      '@type': 'Dataset',
      '@id': `${SITE_URL}#dataset`,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      url: SITE_URL,
      codeRepository: GITHUB_URL,
      isAccessibleForFree: true,
      license: 'https://opensource.org/licenses/MIT',
    },
  ],
};
