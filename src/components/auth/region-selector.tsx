import { INDIA_REGIONS } from '@/constants/regions';

export function RegionSelector({ region, suggested }: { region: string; suggested: boolean }) {
  return <section className="space-y-3">
    <label htmlFor="preferred-region" className="block text-lg font-medium">Your news region (optional)</label>
    <p id="region-help" className="text-sm text-muted-foreground">
      {suggested ? 'Suggested from your approximate IP location. Confirm or change it below; VPNs can affect the suggestion. ' : ''}
      Choose an Indian state or union territory for future regional news preferences. Your choice stays saved when you travel.
    </p>
    <select id="preferred-region" name="region" defaultValue={region} aria-describedby="region-help region-privacy"
      className="h-12 w-full rounded-2xl border border-border bg-background px-3 text-sm">
      <option value="">No region preference / outside India</option>
      {INDIA_REGIONS.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
    </select>
    <p id="region-privacy" className="text-xs text-muted-foreground">We save only your selected state, not your IP address or precise location. Regional filtering is not available yet.</p>
  </section>;
}
