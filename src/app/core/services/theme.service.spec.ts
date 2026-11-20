import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY } from '../constants/app.constants';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let service: ThemeService;

  beforeEach(() => {
    localStorage.clear();
    service = TestBed.inject(ThemeService);
  });

  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset['theme'];
  });

  it('falls back to the light theme when nothing was stored', () => {
    service.init();

    expect(service.current().id).toBe('light');
    expect(document.documentElement.dataset['theme']).toBe('light');
  });

  it('applies the stored theme on start', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'green');

    service.init();

    expect(service.current().id).toBe('green');
    expect(document.documentElement.dataset['theme']).toBe('green');
  });

  it('ignores an unknown stored theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon-pink');

    service.init();

    expect(service.current().id).toBe('light');
  });

  it('applies and remembers a newly selected theme', () => {
    service.select('dark');

    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
