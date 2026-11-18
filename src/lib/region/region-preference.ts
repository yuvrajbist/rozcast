import { normalizeIndiaRegion } from '@/constants/regions';

type HeaderReader = { get(name: string): string | null };

export function resolveRegionPreference(metadata: Record<string, unknown>, requestHeaders: HeaderReader, isVercel: boolean) {
  const saved = metadata.preferred_region;
  if (metadata.region_confirmed === true) {
    const state = saved && typeof saved === 'object' && 'country' in saved && saved.country === 'IN' && 'state' in saved
      ? normalizeIndiaRegion(saved.state) : null;
    return { region: state ?? '', suggested: false };
  }
  if (isVercel && requestHeaders.get('x-vercel-ip-country') === 'IN') {
    const region = normalizeIndiaRegion(requestHeaders.get('x-vercel-ip-country-region'));
    if (region) return { region, suggested: true };
  }
  return { region: '', suggested: false };
}

export function parseRegionSelection(value: FormDataEntryValue | null) {
  if (value === '' || value === null) return null;
  const state = normalizeIndiaRegion(value);
  if (!state) throw new Error('Choose a valid Indian state or union territory, or skip region selection.');
  return { country: 'IN', state };
}
