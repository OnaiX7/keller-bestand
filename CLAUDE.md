# Keller Bestand – project notes

Offline cellar-inventory app. Angular (latest) + Dexie/IndexedDB, packaged for Android with
Capacitor. Single user, no login, no backend. UI text is German; code and comments are English.

## Stack

- Angular CLI project, TypeScript `strict`, `strictTemplates`. Standalone components only (no NgModules).
- Signals for state, `@if` / `@for` / `@switch` control flow, `inject()` instead of constructor injection,
  `ChangeDetectionStrategy.OnPush` everywhere. Reactive Forms for forms. Zoneless.
- Dexie (IndexedDB) for all data. Hash routing (`withHashLocation`) so it works from static hosts and the WebView.
- `@angular/pwa` service worker (production build, disabled on native). Capacitor 8 for Android
  (`android/` is committed; Gradle outputs are ignored). Plugins: app, filesystem, share, splash-screen.
- `emoji-picker-element` with locally bundled German data (`emoji-data/de/data.json`, copied via `angular.json` assets).
- Styling: SCSS + CSS variables only. Themes are `[data-theme]` blocks in `src/styles/_themes.scss`.
- Tests: Vitest through `ng test`, `fake-indexeddb` for Dexie (`src/test-setup.ts`).

## Commands

`npm start` · `npm test` · `npm run lint` · `npm run format` · `npm run build` ·
`npm run android:sync` · `npm run android:open` · `npm run android:assets`

## Folder structure

```
src/app/core/       constants/, models/, database/ (Dexie + liveQuerySignal), repositories/,
                    services/ (seed, backup, theme, navigation, native-shell, file-export, confirm-dialog),
                    errors/, utils/, data/ (default categories, themes), testing/
src/app/features/   inventory/ products/ categories/ settings/   (one folder per feature)
src/app/shared/     ui/ (dumb reusable components), layout/ (tabs layout, bottom nav), forms/
src/styles/         tokens, themes, base, shared controls
```

Dependency direction: `features` → `shared` → `core`. `core` never imports from `shared` or `features`.

## Code rules

- **Data access only in repositories/services** (`ProductRepository`, `CategoryRepository`, `BackupService`,
  `SeedService`). Components never touch Dexie. Repositories expose a `state` signal (live query) plus async methods.
- **Smart/dumb split:** `*.page.ts` are smart (inject services, hold state). Components in `shared/ui` and the
  small feature components (list items, filters, pickers) are dumb: inputs/outputs only.
- Typed models (`Product`, `Category`, `Theme`, `BackupFile`); no `any`. Prefer `unknown` + type guards.
- No magic numbers or strings: put them in `core/constants/app.constants.ts`.
- Small functions, descriptive names, no duplication. Pure logic goes into plain functions that are unit-tested
  (see `core/utils`, `features/inventory/inventory-filter.ts`, `parseBackup`).
- Comments only where the _why_ is not obvious.
- Quantity is always changed through `ProductRepository.adjustQuantity` (atomic, clamped to 0..MAX_QUANTITY).
- A category that still has products must not be deleted (`CategoryInUseError`, checked in one transaction).
- Seed is idempotent via a `meta` flag, so categories the user deleted do not come back.
- Backup import is validated first (`parseBackup`) and applied in a single transaction.
- Mobile first: interactive elements at least 44px (`--touch-size`), safe areas via `env(safe-area-inset-*)`
  (`--safe-*` tokens), colors only from theme variables.
- Run `npm run lint`, `npm test` and `npm run build` before committing. Commit in small logical steps.

## Adding features

New feature → new folder under `features/` with a lazy-loaded `*.page.ts` route in `app.routes.ts`.
New persisted field → bump the Dexie schema with a new `this.version(n)` in `KellerDatabase`, extend the model,
`parseBackup` and `BACKUP_VERSION` handling, and add tests.
