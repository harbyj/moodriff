/** Rough UTC offsets (hours) for the cast's cities, for local-time stamps. */
export const UTC_OFFSET: Record<string, number> = {
  Doha: 3, 'Mexico City': -6, London: 0, Lisbon: 0, Nairobi: 3, Berlin: 1, Seoul: 9, Mumbai: 5.5, 'São Paulo': -3,
  Lagos: 1, Istanbul: 3, Osaka: 9, 'Buenos Aires': -3,
};

export function localTime(city: string, at: number) {
  const d = new Date(at + (UTC_OFFSET[city] ?? 0) * 3600_000);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}

export const CONTINENT: Record<string, string> = {
  Doha: 'Asia', 'Mexico City': 'North America', London: 'Europe', Lisbon: 'Europe', Seoul: 'Asia', 'São Paulo': 'South America',
  Lagos: 'Africa', Istanbul: 'Europe', Nairobi: 'Africa', Berlin: 'Europe', Mumbai: 'Asia', Osaka: 'Asia', 'Buenos Aires': 'South America',
};
