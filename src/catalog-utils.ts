import type { Scheme } from './eligibility';

export const normalizeSearch = (text: string): string =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

export function searchMatches(scheme: Scheme, query: string): boolean {
  const text = normalizeSearch(
    [
      scheme.name,
      scheme.provider,
      scheme.summary,
      ...(scheme.aliases ?? []),
      ...(scheme.states ?? []),
    ].join(' '),
  );
  const tokens = text.split(/\s+/);
  return normalizeSearch(query)
    .split(/\s+/)
    .every((word) => !word || (word.length <= 3 ? tokens.includes(word) : text.includes(word)));
}

export function inState(scheme: Scheme, state: string, includeNational = true): boolean {
  return !state || (!scheme.states?.length ? includeNational : scheme.states.includes(state));
}

export function sourceCoverage(
  schemes: Scheme[],
  expectedIds: string[],
): { expected: number; present: number; missing: string[] } {
  const available = new Set(schemes.map((s) => s.id));
  return {
    expected: expectedIds.length,
    present: expectedIds.filter((id) => available.has(id)).length,
    missing: expectedIds.filter((id) => !available.has(id)),
  };
}
