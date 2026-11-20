# Keller Bestand

Mobile Bestands-App für den eigenen Keller (Lebensmittel, Getränke usw.). Läuft komplett offline
auf dem Gerät – ohne Login und ohne Backend. Basis ist Angular (Standalone Components, Signals),
die Daten liegen in IndexedDB (Dexie.js). Als Android-App wird sie mit Capacitor verpackt.

## Funktionen (MVP)

- Produkte anlegen, bearbeiten, löschen (Name, Beschreibung, Art, Startmenge)
- Bestand mit großen **+ / −** Buttons ändern (nie unter 0), direkt in der Liste und im Produkt
- Bestandsübersicht mit Suche und Filter nach Art, sortiert nach Name
- Arten (mit Emoji) verwalten; Arten, die noch genutzt werden, lassen sich nicht löschen
- Fünf Themes: Hell, Dunkel, Blau, Grün, Orange
- Backup: Export/Import des gesamten Bestands als JSON-Datei
- Funktioniert offline (Service Worker im Browser, Dateien lokal in der Android-App)

## Voraussetzungen

| Werkzeug                            | Wofür                               | Hinweis                                                    |
| ----------------------------------- | ----------------------------------- | ---------------------------------------------------------- |
| Node.js (aktuelle LTS/Current), npm | Build und Tests                     | `node -v`                                                  |
| Angular CLI (optional)              | `ng`-Befehle direkt nutzen          | `npm i -g @angular/cli` – sonst `npx ng …`                 |
| Android Studio                      | Android-App bauen                   | enthält JDK und Android SDK                                |
| JDK 21                              | Gradle-Build der Android-App        | Das in Android Studio mitgelieferte JDK (JBR) reicht aus   |
| Android SDK Platform 36             | Compile-/Target-SDK der Android-App | Android Studio lädt sie beim ersten Sync nach (Zustimmung) |

## Entwicklung

```powershell
npm install
npm start          # = ng serve, öffnet http://localhost:4200
npm test           # Unit-Tests (einmalig)
npm run test:watch # Unit-Tests im Watch-Modus
npm run lint       # ESLint (angular-eslint)
npm run format     # Prettier
npm run build      # Produktions-Build nach dist/keller-bestand/browser
```

Der Service Worker (Offline-Modus der Web-App) ist nur im Produktions-Build aktiv. Zum Testen:
`npm run build` und danach `npx http-server dist/keller-bestand/browser` (oder ein anderer statischer Server).

## Android-App (APK) bauen

Einmalig einrichten:

1. [Android Studio](https://developer.android.com/studio) installieren und starten. Beim ersten Start
   den Setup-Assistenten durchlaufen (SDK wird installiert).
2. Projekt vorbereiten:

   ```powershell
   npm install
   npm run android:sync   # ng build + npx cap sync android
   npm run android:open   # öffnet das Projekt "android" in Android Studio
   ```

3. In Android Studio warten, bis der Gradle-Sync fertig ist. Fehlt eine SDK-Platform, auf
   _Install missing SDK package(s)_ klicken und die Lizenz akzeptieren. Falls Android Studio nach
   dem JDK fragt: **Settings → Build, Execution, Deployment → Build Tools → Gradle → Gradle JDK**
   auf das mitgelieferte _jbr-21_ (bzw. ein JDK 21) stellen.

**Debug-APK erzeugen:** `Build → Build Bundle(s) / APK(s) → Build APK(s)`. Android Studio zeigt danach
einen Link _locate_. Die Datei liegt unter
`android\app\build\outputs\apk\debug\app-debug.apk`.
(Alternativ in einer Konsole im Ordner `android`: `.\gradlew.bat assembleDebug`, dafür muss
`JAVA_HOME` auf ein JDK 21 zeigen.)

**Aufs Handy bekommen – Variante A: USB-Debugging (direkt starten)**

1. Am Handy: _Einstellungen → Über das Telefon_ → 7× auf die **Build-Nummer** tippen
   (schaltet die Entwickleroptionen frei).
2. _Entwickleroptionen → USB-Debugging_ aktivieren, Handy per USB anschließen und die
   Debugging-Anfrage am Handy bestätigen.
3. In Android Studio das Handy oben in der Geräteliste auswählen und auf **Run ▶** klicken.

**Variante B: APK-Datei übertragen**

1. `app-debug.apk` aufs Handy kopieren (USB-Kabel, Cloud-Ordner, E-Mail an dich selbst …).
2. Auf dem Handy die Datei antippen und die Installation aus dieser Quelle erlauben
   („Unbekannte Apps installieren“ für den verwendeten Dateimanager/Browser).

Nach Änderungen am Web-Code immer erst `npm run android:sync` ausführen, dann in Android Studio neu starten.

### Eigenes App-Icon und Splash-Screen

Aktuell sind Platzhalter im Ordner `assets/` hinterlegt (blauer Hintergrund mit Kisten-Symbol).
Eigene Bilder einsetzen:

1. Diese Dateien in `assets/` ersetzen (PNG):
   - `icon-only.png` (1024×1024, ganzes Icon)
   - `icon-foreground.png` (1024×1024, transparent, Motiv in der Mitte ~66 %)
   - `icon-background.png` (1024×1024, Hintergrundfarbe)
   - `splash.png` und `splash-dark.png` (2732×2732, Motiv mittig)
2. `npm run android:assets` ausführen (erzeugt alle Android-Größen), danach `npm run android:sync`.

Die PWA-Icons liegen in `public/icons/`. `npm run assets:placeholders` erzeugt die Platzhalter neu.

## Backup – wichtig!

Alle Daten liegen **nur auf dem Gerät**. Wird die App deinstalliert oder ihre Daten gelöscht,
sind die Daten weg.

- **Einstellungen → Backup exportieren** erzeugt `keller-bestand-backup-JJJJ-MM-TT.json`. Auf Android
  öffnet sich das Teilen-Menü (z. B. in Google Drive speichern oder per E-Mail senden); im Browser
  wird die Datei heruntergeladen.
- **Backup importieren** ersetzt den gesamten Bestand (mit Warnung vor dem Überschreiben). Ungültige
  Dateien werden abgelehnt, die vorhandenen Daten bleiben dann unverändert.

Empfehlung: regelmäßig exportieren und die Datei außerhalb des Handys aufbewahren.

## Projektstruktur

```
src/app/
  core/        Dexie-Datenbank, Repositories, Services (Seed, Backup, Theme, Native), Models, Konstanten
  features/
    inventory/   Bestandsliste, Suche, Filter, Plus/Minus
    products/    Formular zum Anlegen/Bearbeiten
    categories/  Arten und Emojis verwalten
    settings/    Themes, Export/Import
  shared/      Wiederverwendbare Bausteine (Quantity-Stepper, Emoji-Picker, Confirm-Dialog, Layout …)
android/       Capacitor-Android-Projekt (wird mit eingecheckt, Build-Artefakte nicht)
assets/        Quellbilder für App-Icon und Splash
```

Details zu Architektur und Code-Regeln stehen in [CLAUDE.md](CLAUDE.md).

## Roadmap (mögliche nächste Features)

- Mindestbestand pro Produkt mit Warnung
- Ablaufdatum (MHD) mit Erinnerung
- Barcode-Scan zum schnellen Anlegen
- Einheiten (Stück, kg, Liter …)
- Einkaufsliste aus Produkten unter Mindestbestand
- Lagerorte (Keller, Vorratsschrank, Tiefkühltruhe …)
