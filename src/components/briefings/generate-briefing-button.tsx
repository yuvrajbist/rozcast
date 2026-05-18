import { generateBriefing } from '@/features/briefings/actions';

import { Button } from '@/components/ui/button';

export function GenerateBriefingButton() {
  return (
    <form action={generateBriefing}>
      <Button className="rounded-2xl">
        Generate today&apos;s briefing
      </Button>
    </form>
  );
}