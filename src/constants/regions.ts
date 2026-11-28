export const INDIA_REGIONS = [
  ['AN', 'Andaman and Nicobar Islands'], ['AP', 'Andhra Pradesh'], ['AR', 'Arunachal Pradesh'],
  ['AS', 'Assam'], ['BR', 'Bihar'], ['CH', 'Chandigarh'], ['CT', 'Chhattisgarh'],
  ['DH', 'Dadra and Nagar Haveli and Daman and Diu'], ['DL', 'Delhi'], ['GA', 'Goa'],
  ['GJ', 'Gujarat'], ['HR', 'Haryana'], ['HP', 'Himachal Pradesh'], ['JK', 'Jammu and Kashmir'],
  ['JH', 'Jharkhand'], ['KA', 'Karnataka'], ['KL', 'Kerala'], ['LA', 'Ladakh'],
  ['LD', 'Lakshadweep'], ['MP', 'Madhya Pradesh'], ['MH', 'Maharashtra'], ['MN', 'Manipur'],
  ['ML', 'Meghalaya'], ['MZ', 'Mizoram'], ['NL', 'Nagaland'], ['OR', 'Odisha'],
  ['PY', 'Puducherry'], ['PB', 'Punjab'], ['RJ', 'Rajasthan'], ['SK', 'Sikkim'],
  ['TN', 'Tamil Nadu'], ['TG', 'Telangana'], ['TR', 'Tripura'], ['UP', 'Uttar Pradesh'],
  ['UT', 'Uttarakhand'], ['WB', 'West Bengal'],
] as const;

// Some providers use newer subdivision codes; normalize to our stored keys.
const ALIASES: Record<string, string> = { CG: 'CT', OD: 'OR', TS: 'TG', UK: 'UT' };

export function normalizeIndiaRegion(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const code = value.trim().toUpperCase().replace(/^IN-/, '');
  const normalized = ALIASES[code] ?? code;
  return INDIA_REGIONS.some(([key]) => key === normalized) ? normalized : null;
}

export const REGIONAL_NEWS_TOPIC = 'Regional News';

export function getIndiaRegionName(value: unknown) {
  const code = normalizeIndiaRegion(value);
  return INDIA_REGIONS.find(([key]) => key === code)?.[1];
}
