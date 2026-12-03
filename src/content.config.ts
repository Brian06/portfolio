import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Placeholder links are allowed as '#' until real URLs exist. */
const href = z.union([z.url(), z.literal('#'), z.string().startsWith('/')]);

const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use 'YYYY-MM'");

const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: ({ image }) =>
    z.object({
      order: z.number().int(),
      title: z.string(),
      description: z.string(),
      featured: z.boolean().default(false),
      /** Which generated illustration to draw on the card. */
      art: z.enum(['chart', 'terminal', 'tiles', 'calendar']),
      tags: z.array(z.string()).min(1),
      source: href.optional(),
      live: href.optional(),
      /** A screenshot of the project, relative to projects.json. Shown instead of the art. */
      screenshot: image().optional(),
    }),
});

const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    company: z.string(),
    /** Client project, when the role was on assignment. */
    project: z.string().optional(),
    /** Month as 'YYYY-MM'. */
    start: month,
    /** Omit for a current role. */
    end: month.optional(),
    /** Leadership roles held in the job, shown as highlighted badges. */
    leadership: z.array(z.string()).default([]),
    technologies: z.array(z.string()).default([]),
    points: z.array(z.string()).min(1),
  }),
});

const stack = defineCollection({
  loader: file('src/content/stack.json'),
  schema: z.object({
    order: z.number().int(),
    heading: z.string(),
    items: z.array(z.object({ name: z.string(), note: z.string().optional() })).min(1),
  }),
});

export const collections = { projects, experience, stack };
