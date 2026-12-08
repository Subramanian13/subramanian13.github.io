import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const media = z.object({ src: z.string(), alt: z.string(), caption: z.string().optional() });
const metric = z.object({ id: z.string(), value: z.string(), label: z.string(), context: z.string(), source: z.string(), approved: z.boolean(), featured: z.boolean().default(false), group: z.enum(['production','pilot','final evaluation','other']).default('other'), before: z.number().optional(), after: z.number().optional() });
const base = z.object({ title: z.string(), summary: z.string(), order: z.number().int(), featured: z.boolean().default(false), status: z.enum(['published', 'draft']).default('published') });
const experience = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/experience' }),
  schema: base.extend({ company: z.string(), role: z.string(), period: z.string().optional(), employment: z.string().optional(), location: z.string().optional(), overview: z.string().optional(), contributions: z.array(z.string()).default([]), technologies: z.array(z.string()).default([]), relatedWork: z.array(z.string()).default([]), project: z.string().optional(), projectProblem: z.string().optional(), projectWorkflow: z.string().optional(), projectOutcome: z.string().optional(), additional: z.boolean().default(false) }),
});
const work = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/work' }),
  schema: base.extend({ company: z.string(), customers: z.array(z.string()).default([]), category: z.enum(['Applied AI', 'Machine Learning', 'Data Engineering', 'Enterprise Integrations', 'Analytics & Automation']), type: z.string().optional(), problem: z.string().optional(), solution: z.array(z.string()).default([]), contribution: z.array(z.string()).default([]), architecture: z.array(z.string()).default([]), outcomes: z.array(z.string()).default([]), technologies: z.array(z.string()).default([]), metrics: z.array(metric).default([]), media: z.array(media).default([]), relatedWork: z.array(z.string()).default([]), detail: z.boolean().default(false) }),
});
const projects = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/projects' }),
  schema: base.extend({ category: z.string(), motivation: z.string().optional(), statusNote: z.string().optional(), future: z.array(z.string()).default([]), problem: z.string().optional(), users: z.string().optional(), features: z.array(z.object({ title: z.string(), description: z.string(), image: media.optional() })).default([]), workflow: z.array(z.string()).default([]), architecture: z.array(z.string()).default([]), decisions: z.array(z.string()).default([]), technologies: z.array(z.string()).default([]), screenshots: z.array(media).default([]), video: z.url().optional(), caseStudy: z.url().optional(), github: z.url().optional(), demo: z.url().optional(), detail: z.boolean().default(false) }),
});
const achievements = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/achievements' }),
  schema: base.extend({ event: z.string(), team: z.string().optional(), technologies: z.array(z.string()).default([]), architecture: z.array(z.string()).default([]), relatedWork: z.string().optional(), year: z.number().int().optional(), recognition: z.string(), organizer: z.string().optional(), project: z.string().optional(), problem: z.string().optional(), solution: z.array(z.string()).default([]), outcome: z.string().optional(), contribution: z.string().optional(), media: z.array(media).default([]), certificate: z.string().optional(), links: z.array(z.object({ label: z.string(), href: z.url() })).default([]), detail: z.boolean().default(false) }),
});
export const collections = { experience, work, projects, achievements };
