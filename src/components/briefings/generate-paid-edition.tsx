'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { GenerationProgress, PaidEditionKind } from '@/lib/briefings/generation-progress';

const endpoint = '/api/briefings/generation';

function getStage(progress: number) {
  if (progress >= 95) return 'Saving your briefing';
  if (progress >= 90) return 'Finalizing audio';
  if (progress >= 45) return 'Generating audio';
  if (progress >= 25) return 'Writing the script';
  return 'Finding news articles';
}

export function GeneratePaidEdition({ kind, initial, canGenerate }: {
  kind: PaidEditionKind;
  initial: GenerationProgress | null;
  canGenerate: boolean;
}) {
  const [generation, setGeneration] = useState(initial);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState('');
  const [pollError, setPollError] = useState('');
  const labelId = useId();
  const router = useRouter();
  const activeId = generation?.status === 'queued' || generation?.status === 'generating'
    ? generation.id : null;

  useEffect(() => {
    if (!activeId) return;
    const statusUrl = `${endpoint}?id=${encodeURIComponent(activeId)}`;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;

    async function poll() {
      try {
        const response = await fetch(statusUrl, { signal: controller.signal });
        if (response.status >= 400 && response.status < 500) {
          const { error } = await response.json();
          if (!controller.signal.aborted) setPollError(error);
          return;
        }
        if (!response.ok) throw new Error('Progress unavailable');
        const progress: GenerationProgress = await response.json();
        if (controller.signal.aborted) return;
        setGeneration(progress);
        setPollError('');
        if (progress.status !== 'queued') setStartError('');
        if (progress.status === 'ready') router.refresh();
        if (progress.status === 'ready' || progress.status === 'failed') return;
      } catch {
        if (controller.signal.aborted) return;
        setPollError('Could not refresh progress. Reconnecting…');
      }
      timer = setTimeout(poll, 3000);
    }

    timer = setTimeout(poll, 1000);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [activeId, router]);

  async function start() {
    setStarting(true);
    setStartError('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind }),
      });
      const result = await response.json();
      if (!response.ok) {
        setStartError(result.error);
        return;
      }
      const progress: GenerationProgress = result;
      setGeneration(progress);
      setPollError('');
      if (progress.status === 'ready') router.refresh();
    } catch {
      setStartError('Could not start generation. Please try again.');
    } finally {
      setStarting(false);
    }
  }

  if (generation?.status === 'ready') {
    return <Link href={`/player?id=${generation.id}`} className="text-sm font-medium text-premium hover:underline">Play briefing</Link>;
  }

  const progress = generation?.progress ?? 0;
  const stage = generation?.status === 'queued' ? 'Queued for generation' : getStage(progress);
  const label = kind === 'regional' ? 'Generate regional news' : 'Generate personal briefing';

  return (
    <div className="space-y-3">
      {(activeId || starting) && (
        <div className="space-y-2">
          <div id={labelId} role="status" className="flex justify-between gap-3 text-sm text-premium">
            <span>{starting ? 'Requesting generation…' : stage}</span>
            <span>{progress}%</span>
          </div>
          <progress aria-labelledby={labelId} max={100} value={progress} className="block h-2 w-full overflow-hidden rounded-full bg-premium/15 [&::-moz-progress-bar]:bg-premium [&::-webkit-progress-bar]:bg-premium/15 [&::-webkit-progress-value]:bg-premium" />
        </div>
      )}
      {generation?.status === 'failed' && !starting && (
        <p role="status" className="text-sm text-destructive">Generation failed. You can try again.</p>
      )}
      {(startError || pollError) && <p role="status" className="text-sm text-destructive">{startError || pollError}</p>}
      {canGenerate && !starting && (!activeId || generation?.canResend) && (
        <Button type="button" size="lg" onClick={start} className="bg-premium px-4 text-black hover:bg-premium/85">
          {generation?.status === 'failed' || generation?.canResend ? 'Retry generation' : label}
        </Button>
      )}
    </div>
  );
}
