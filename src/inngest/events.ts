import { eventType, staticSchema } from 'inngest';

export type GenerateBriefingEventData = {
  briefingId: string;

  cacheKey: string;

  topics: string[];

  language: string;

  duration: string;

  durationSeconds: number;

  region?: string;

  queuedAt?: string;
};

export const generateBriefingEvent = eventType('briefing/generate', {
  schema: staticSchema<GenerateBriefingEventData>(),
});
