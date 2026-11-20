import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { THEME_STORAGE_KEY } from '../constants/app.constants';
import { DEFAULT_THEME_ID, THEMES } from '../data/themes';
import { Theme, ThemeId } from '../models/theme.model';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly selectedId = signal<ThemeId>(DEFAULT_THEME_ID);

  readonly themes = THEMES;
  readonly current = computed<Theme>(
    () => THEMES.find((theme) => theme.id === this.selectedId()) ?? THEMES[0],
  );

  /** Applies the stored theme. Called once at app start, before the first render. */
  init(): void {
    this.apply(this.readStoredThemeId() ?? DEFAULT_THEME_ID);
  }

  select(id: ThemeId): void {
    this.apply(id);
    this.storeThemeId(id);
  }

  private apply(id: ThemeId): void {
    this.selectedId.set(id);
    const root = this.document.documentElement;
    root.dataset['theme'] = id;
    root.style.colorScheme = this.current().colorScheme;
    this.syncBrowserThemeColor();
  }

  /** Keeps the browser/PWA chrome in sync with the theme's surface color. */
  private syncBrowserThemeColor(): void {
    const view = this.document.defaultView;
    const meta = this.document.querySelector('meta[name="theme-color"]');
    if (!view || !meta) {
      return;
    }
    const surfaceColor = view
      .getComputedStyle(this.document.documentElement)
      .getPropertyValue('--color-surface')
      .trim();
    if (surfaceColor) {
      meta.setAttribute('content', surfaceColor);
    }
  }

  private readStoredThemeId(): ThemeId | null {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      return THEMES.find((theme) => theme.id === stored)?.id ?? null;
    } catch {
      return null; // Storage can be unavailable (e.g. blocked by the browser)
    }
  }

  private storeThemeId(id: ThemeId): void {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      // The theme still applies for this session; it just will not be remembered.
    }
  }
}
