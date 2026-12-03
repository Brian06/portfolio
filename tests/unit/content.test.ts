/**
 * Checks the content files against the collection schemas and a few rules
 * the schemas cannot express, so a mistake fails here rather than in the build.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { z } from 'astro/zod';
import { describe, expect, it } from 'vitest';
import { experienceSchema, projectSchema, stackSchema } from '../../src/lib/content-schemas';
import { nav, site } from '../../src/site.config';

const contentDir = resolve(import.meta.dirname, '../../src/content');
const read = (name: string) =>
  JSON.parse(readFileSync(resolve(contentDir, name), 'utf8')) as Record<string, unknown>[];

// In tests an image is just a path; the test below checks the file exists.
const projectData = z.array(projectSchema(() => z.string())).parse(read('projects.json'));
const experience = z.array(experienceSchema).parse(read('experience.json'));
const stack = z.array(stackSchema).parse(read('stack.json'));

const unique = (values: unknown[]) => new Set(values).size === values.length;

describe.each([
  ['projects.json', read('projects.json')],
  ['experience.json', read('experience.json')],
  ['stack.json', read('stack.json')],
])('%s', (_, entries) => {
  it('has at least one entry', () => {
    expect(entries.length).toBeGreaterThan(0);
  });

  it('gives every entry its own id and order', () => {
    expect(unique(entries.map((e) => e.id))).toBe(true);
    expect(unique(entries.map((e) => e.order))).toBe(true);
  });
});

describe('experience', () => {
  it('has exactly one current role', () => {
    expect(experience.filter((job) => !job.end)).toHaveLength(1);
  });

  it('orders roles from newest to oldest', () => {
    const byOrder = [...experience].sort((a, b) => a.order - b.order);
    const starts = byOrder.map((job) => job.start);
    expect(starts).toEqual([...starts].sort().reverse());
  });

  it('rejects a role that ends before it starts', () => {
    const job = { ...experience[0], start: '2024-05', end: '2024-01' };
    expect(experienceSchema.safeParse(job).success).toBe(false);
  });

  it('rejects months that are not YYYY-MM', () => {
    for (const start of ['2024-13', '2024-1', 'Jan 2024']) {
      expect(experienceSchema.safeParse({ ...experience[0], start }).success).toBe(false);
    }
  });
});

describe('projects', () => {
  it.each(projectData.filter((p) => p.screenshot).map((p) => [p.title, p.screenshot!]))(
    '%s points to a screenshot that exists',
    (_, screenshot) => {
      expect(existsSync(resolve(dirname(resolve(contentDir, 'projects.json')), screenshot))).toBe(
        true,
      );
    },
  );
});

describe('technologies', () => {
  it('lists no technology twice in a group', () => {
    for (const group of stack) expect(unique(group.items.map((i) => i.name))).toBe(true);
  });
});

describe('site config', () => {
  it('has a section for every navigation link', () => {
    const sectionsDir = resolve(import.meta.dirname, '../../src/components/sections');
    const markup = readdirSync(sectionsDir)
      .map((file) => readFileSync(resolve(sectionsDir, file), 'utf8'))
      .join('\n');
    for (const item of nav) expect(markup).toContain(`id="${item.id}"`);
  });

  it('has a prompt with the placeholders the hero fills in', () => {
    expect(site.summary.prompt).toContain('{url}');
    expect(site.summary.prompt).toContain('{name}');
  });
});
