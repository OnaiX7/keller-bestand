import { effect, inject, Injectable, Injector } from '@angular/core';
import { Router } from '@angular/router';
import { App } from '@capacitor/app';
import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';
import { ROUTE_CATEGORIES, ROUTE_INVENTORY, ROUTE_SETTINGS } from '../constants/app.constants';
import { ConfirmDialogService } from './confirm-dialog.service';
import { NavigationService } from './navigation.service';
import { ThemeService } from './theme.service';

const TAB_ROUTES: readonly string[] = [ROUTE_INVENTORY, ROUTE_CATEGORIES, ROUTE_SETTINGS];

/** Wires the app into the Android shell (system bars, back button). Does nothing in a browser. */
@Injectable({ providedIn: 'root' })
export class NativeShellService {
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly navigation = inject(NavigationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly theme = inject(ThemeService);

  init(): void {
    if (!Capacitor.isNativePlatform()) {
      return;
    }
    effect(() => this.updateSystemBarStyle(), { injector: this.injector });
    void App.addListener('backButton', () => this.handleBackButton());
  }

  /** Dark theme needs light icons in the status bar and vice versa. */
  private updateSystemBarStyle(): void {
    const style =
      this.theme.current().colorScheme === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
    void SystemBars.setStyle({ style });
  }

  /** Closes an open dialog first, then steps back; the home tab is the only place that exits. */
  private handleBackButton(): void {
    if (this.confirmDialog.isOpen()) {
      this.confirmDialog.dismiss();
      return;
    }
    const path = this.router.url.split('?')[0];
    if (path === ROUTE_INVENTORY) {
      void App.exitApp();
    } else if (TAB_ROUTES.includes(path)) {
      void this.router.navigateByUrl(ROUTE_INVENTORY, { replaceUrl: true });
    } else {
      this.navigation.goBack();
    }
  }
}
