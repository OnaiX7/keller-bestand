import { CategoryDraft } from '../models/category.model';

export const DEFAULT_CATEGORIES: readonly CategoryDraft[] = [
  { name: 'Fleisch', emoji: '🥩' },
  { name: 'Getränke', emoji: '🥤' },
  { name: 'Saucen', emoji: '🥫' },
  { name: 'Pasta', emoji: '🍝' },
  { name: 'Konserven', emoji: '🥫' },
  { name: 'Gewürze', emoji: '🧂' },
  { name: 'Backwaren', emoji: '🍞' },
  { name: 'Tiefkühl', emoji: '❄️' },
  { name: 'Sonstiges', emoji: '🧴' },
];
