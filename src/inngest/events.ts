export type GenerateBriefingEvent = {
  name: 'briefing/generate';

  data: {
    userId: string;

    topics: string[];

    language: string;

    duration: string;
  };
};