import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.emygro.kellerbestand',
  appName: 'Keller Bestand',
  webDir: 'dist/keller-bestand/browser',
  android: {
    // Release builds must not allow remote debugging or mixed content.
    allowMixedContent: false,
  },
  plugins: {
    SystemBars: {
      // "native": the WebView respects safe areas; the app reads them via env(safe-area-inset-*).
      insetsHandling: 'native',
      // Matches the viewport-fit=cover meta tag in index.html and avoids layout jumps on start.
      initialViewportFitValueHint: 'cover',
    },
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: '#2563eb',
    },
  },
};

export default config;
