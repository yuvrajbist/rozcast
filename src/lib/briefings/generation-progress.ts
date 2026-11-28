import type { Briefing } from '@/types/database';

export type PaidEditionKind = 'personalized' | 'regional';

export function getGenerationProgress(briefing: Pick<Briefing, 'id' | 'status' | 'metadata' | 'updated_at' | 'audio_url'>) {
  const metadata = briefing.metadata;
  const recorded = metadata && typeof metadata === 'object' && !Array.isArray(metadata)
    ? metadata.generation_progress : null;
  const status = briefing.status === 'ready' && !briefing.audio_url ? 'failed' : briefing.status;
  const progress = status === 'ready' ? 100
    : status === 'generating' && typeof recorded === 'number' ? recorded
      : 0;

  return {
    id: briefing.id,
    status,
    progress,
    canResend: status === 'queued' && Date.now() - Date.parse(briefing.updated_at) >= 30_000,
  };
}

export type GenerationProgress = ReturnType<typeof getGenerationProgress>;
