/**
 * Single source of truth for personal details, navigation and SEO defaults.
 * Everything marked TODO is a placeholder carried over from the design.
 */
export const site = {
  name: 'Elena Marín',
  givenName: 'Elena',
  familyName: 'Marín',
  jobTitle: 'Senior interface engineer',
  role: 'Interface engineer and designer',
  intro: 'I build fast, accessible interfaces and the design systems behind them.',
  description:
    'Elena Marín is a senior interface engineer and designer building fast, accessible interfaces and the design systems behind them.',
  status: 'Available for new projects from January 2027',
  email: 'hello@elenamarin.dev',
  locale: 'en_US',
  lang: 'en',
  knowsLanguage: ['English', 'Spanish'],
  socials: [
    { label: 'GitHub', href: '#' }, // TODO: profile URL
    { label: 'LinkedIn', href: '#' }, // TODO: profile URL
  ],
  cv: { label: 'Download CV', href: '#' }, // TODO: e.g. '/elena-marin-cv.pdf' in /public
} as const;

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'technologies', label: 'Technologies' },
] as const;

export type SectionId = (typeof nav)[number]['id'] | 'contact';
