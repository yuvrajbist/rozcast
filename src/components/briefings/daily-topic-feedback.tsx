'use client';

import { useActionState } from 'react';
import { saveTopicFeedback } from '@/features/briefings/save-topic-feedback';
import type { TopicFeedback } from '@/lib/briefings/topic-feedback';

const choices = [
  { value: 'interested', label: 'Interested' },
  { value: 'not_interested', label: 'Not interested' },
] as const;

export function DailyTopicFeedback({ briefingId, topic, choice }: {
  briefingId: string;
  topic: string;
  choice: TopicFeedback | null;
}) {
  const [state, action, pending] = useActionState(
    saveTopicFeedback.bind(null, briefingId, topic),
    { choice, message: '' },
  );

  return (
    <form action={action} className="space-y-1">
      <fieldset disabled={pending} className="flex flex-wrap items-center gap-2">
        <legend className="mb-1 text-sm font-medium">{topic}</legend>
        {choices.map(({ value, label }) => (
          <button key={value} type="submit" name="choice" value={value}
            aria-pressed={state.choice === value}
            className="rounded-full border border-border px-3 py-1 text-sm hover:border-premium aria-pressed:border-premium aria-pressed:text-premium disabled:opacity-60">
            {label}
          </button>
        ))}
      </fieldset>
      <p role="status" className="text-xs text-muted-foreground">{pending ? 'Saving…' : state.message}</p>
    </form>
  );
}
