import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { experienceSchema, projectSchema, stackSchema } from './lib/content-schemas';

const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: ({ image }) => projectSchema(image),
});

const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: experienceSchema,
});

const stack = defineCollection({
  loader: file('src/content/stack.json'),
  schema: stackSchema,
});

export const collections = { projects, experience, stack };
