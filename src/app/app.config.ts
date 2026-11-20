import {
  ApplicationConfig,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { Capacitor } from '@capacitor/core';
import { routes } from './app.routes';
import { initializeApp } from './core/app-initializer';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Hash URLs work from any static host and inside the Android WebView without server rewrites.
    provideRouter(routes, withHashLocation(), withComponentInputBinding()),
    provideAppInitializer(initializeApp),
    provideServiceWorker('ngsw-worker.js', {
      // The Android app already ships all files locally, so it needs no service worker.
      enabled: !isDevMode() && !Capacitor.isNativePlatform(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
