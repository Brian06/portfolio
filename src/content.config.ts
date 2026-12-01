import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Placeholder links are allowed as '#' until real URLs exist. */
const href = z.union([z.url(), z.literal('#'), z.string().startsWith('/')]);

const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    description: z.string(),
    featured: z.boolean().default(false),
    /** Which generated illustration to draw on the card. */
    art: z.enum(['chart', 'terminal', 'tiles', 'calendar']),
    tags: z.array(z.string()).min(1),
    source: href.optional(),
    live: href.optional(),
  }),
});

const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: z.object({
    order: z.number().int(),
    title: z.string(),
    company: z.string(),
    place: z.enum(['Remote', 'Hybrid', 'On-site']),
    start: z.number().int(),
    /** Omit for a current role. */
    end: z.number().int().optional(),
    points: z.array(z.string()).min(1),
  }),
});

const stack = defineCollection({
  loader: file('src/content/stack.json'),
  schema: z.object({
    order: z.number().int(),
    heading: z.string(),
    items: z.array(z.object({ name: z.string(), note: z.string() })).min(1),
  }),
});

export const collections = { projects, experience, stack };
