import { inject } from '@angular/core';
import { NativeShellService } from './services/native-shell.service';
import { SeedService } from './services/seed.service';
import { ThemeService } from './services/theme.service';

/** Runs before the first render so the stored theme is applied without a flash. */
export function initializeApp(): Promise<void> {
  inject(ThemeService).init();
  inject(NativeShellService).init();

  return inject(SeedService)
    .seedDefaultCategories()
    .catch((error: unknown) => {
      // The pages show their own error state when the database is unusable.
      console.error('Seeding the default categories failed', error);
    });
}
