import { Theme, ThemeId } from '../models/theme.model';

export const DEFAULT_THEME_ID: ThemeId = 'light';

export const THEMES: readonly Theme[] = [
  { id: 'light', label: 'Hell', colorScheme: 'light' },
  { id: 'dark', label: 'Dunkel', colorScheme: 'dark' },
  { id: 'blue', label: 'Blau', colorScheme: 'light' },
  { id: 'green', label: 'Grün', colorScheme: 'light' },
  { id: 'orange', label: 'Orange', colorScheme: 'light' },
  { id: 'rose', label: 'Altrosa', colorScheme: 'light' },
];
