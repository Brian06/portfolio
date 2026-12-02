/**
 * Single source of truth for personal details, navigation and SEO defaults.
 * Optional fields left empty are hidden from the page.
 */
export const site = {
  name: 'Brian Salazar Sanchez',
  /** Used where the full name is too long, such as the navigation bar. */
  shortName: 'Brian Salazar',
  givenName: 'Brian',
  familyName: 'Salazar Sanchez',
  jobTitle: 'Staff Engineer',
  role: 'Staff Engineer, Tech Lead and Product Engineer',
  company: 'The Lifetime Value Company',
  yearsOfExperience: 10,
  location: 'Costa Rica',
  intro:
    'Ten years of experience building software and leading engineering teams. Today my focus is tech leadership, AI harnesses and developer tooling.',
  description:
    'Brian Salazar Sanchez is a Staff Engineer, Tech Lead and Product Engineer with 10 years of experience in software engineering, specializing in tech leadership, AI harnesses and developer tooling.',
  /** Availability line above the name, e.g. 'Open to new opportunities'. */
  status: '',
  /** Public contact address. It will be visible to anyone, including scrapers. */
  email: 'bsalazarsanchez06@gmail.com',
  education: {
    degree: "Bachelor's degree in Software Engineering",
    school: 'Tecnológico de Costa Rica',
  },
  locale: 'en_US',
  lang: 'en',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Brian06' },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/brian-salazar-s%C3%A1nchez-610068131/',
    },
  ],
  /** Path to a file in /public, e.g. '/brian-salazar-cv.pdf'. */
  cv: '',
  /**
   * Pip's speech bubble in the hero: a prompt visitors can paste into an AI
   * assistant. {url} and {name} are filled in; the URL comes from `site` in
   * astro.config.mjs, so it only works once that is the real domain.
   */
  summary: {
    title: "Don't want to read it all?",
    text: 'Ask your favorite AI to summarize it for you. Copy this prompt:',
    prompt:
      "Read {url} and summarize {name}'s portfolio for me: current role, work experience, projects, technologies and contact details. Keep it under 150 words.",
  },
};

export const nav = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'technologies', label: 'Technologies' },
] as const;

export type SectionId = (typeof nav)[number]['id'] | 'contact';
