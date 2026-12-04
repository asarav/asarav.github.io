import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';

/**
 * Every data file is validated on load against the shape its page expects, so
 * a missing or misspelled key fails the build with the file and field that
 * broke instead of silently rendering undefined. The parsed file is also
 * cached: consumption.yaml alone is 19k lines, and every page that reads it in
 * one build would otherwise re-read and re-validate it per call.
 */

const calendarSchema = z.array(
  z.object({
    month: z.string(),
    day: z.number(),
    page: z.string(),
    label: z.string()
  })
);

const gameSchema = z.array(
  z.object({
    title: z.string(),
    style: z.string(),
    link: z.string(),
    images: z.array(z.object({ src: z.string() })).min(1, 'a game needs at least one image'),
    explanation: z.string()
  })
);

const logSchema = z.array(
  z.object({
    date: z.string(),
    explanation: z.string(),
    image: z.string().optional(),
    image2: z.string().optional()
  })
);

const songSchema = z.array(
  z.object({
    title: z.string(),
    src: z.string(),
    explanation: z.string()
  })
);

const mediumSchema = z.array(
  z.object({
    title: z.string(),
    url: z.string(),
    date: z.string(),
    views: z.union([z.string(), z.number()]).optional(),
    image: z.string(),
    blurb: z.string().optional()
  })
);

const consumptionSchema = z.array(
  z.object({
    title: z.string(),
    type: z.string(),
    completionDate: z.string(),
    // A handful of entries record a bare year, and a few leave it empty.
    sourceDateAndInfo: z.union([z.string(), z.number()]).nullish(),
    source: z.string(),
    image: z.string(),
    explanation: z.string()
  })
);

export type CalendarEntry = z.infer<typeof calendarSchema>[number];
export type Game = z.infer<typeof gameSchema>[number];
export type LogEntry = z.infer<typeof logSchema>[number];
export type Song = z.infer<typeof songSchema>[number];
export type MediumArticle = z.infer<typeof mediumSchema>[number];
export type ConsumptionEntry = z.infer<typeof consumptionSchema>[number];

const cache = new Map<string, unknown>();

function loadData<T>(file: string, schema: z.ZodType<T>): T {
  const cached = cache.get(file);
  if (cached !== undefined) return cached as T;

  const source = fs.readFileSync(path.join(process.cwd(), 'src', 'data', file), 'utf8');
  const parsed = schema.safeParse(parse(source));

  if (!parsed.success) {
    throw new Error(`src/data/${file} does not match its schema:\n${z.prettifyError(parsed.error)}`);
  }

  cache.set(file, parsed.data);
  return parsed.data;
}

export function calendarEntries(): CalendarEntry[] {
  return loadData('calendar.yml', calendarSchema);
}

export function games(): Game[] {
  return loadData('games.yaml', gameSchema);
}

export function logEntries(): LogEntry[] {
  return loadData('log.yaml', logSchema);
}

export function songs(): Song[] {
  return loadData('music.yaml', songSchema);
}

export function mediumArticles(): MediumArticle[] {
  return loadData('medium.yml', mediumSchema);
}

export function consumptionEntries(): ConsumptionEntry[] {
  return loadData('consumption.yaml', consumptionSchema);
}
