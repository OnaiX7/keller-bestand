export const THEME_IDS = ['light', 'dark', 'blue', 'green', 'orange'] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export interface Theme {
  id: ThemeId;
  label: string;
  colorScheme: 'light' | 'dark';
}
