import { SORT_LOCALE } from '../constants/app.constants';

export function compareByName(a: { name: string }, b: { name: string }): number {
  return a.name.localeCompare(b.name, SORT_LOCALE, { sensitivity: 'base' });
}

export function sortByName<T extends { name: string }>(items: readonly T[]): T[] {
  return [...items].sort(compareByName);
}
