import { Provider } from '@angular/core';
import { DATABASE_NAME_TOKEN } from '../database/keller-database';

let databaseCounter = 0;

/** Gives each test its own IndexedDB database so cases cannot influence each other. */
export function provideIsolatedDatabase(): Provider {
  databaseCounter += 1;
  return { provide: DATABASE_NAME_TOKEN, useValue: `keller-bestand-test-${databaseCounter}` };
}
