import { computed, Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** Renders the confirm button in the danger color (e.g. for deletions). */
  destructive?: boolean;
}

interface PendingConfirmation {
  options: ConfirmOptions;
  resolve: (confirmed: boolean) => void;
}

/** Promise-based confirmation. The dialog itself is rendered once by ConfirmDialogComponent. */
@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private readonly pending = signal<PendingConfirmation | null>(null);

  readonly options = computed(() => this.pending()?.options ?? null);
  readonly isOpen = computed(() => this.pending() !== null);

  confirm(options: ConfirmOptions): Promise<boolean> {
    this.dismiss();
    return new Promise<boolean>((resolve) => this.pending.set({ options, resolve }));
  }

  accept(): void {
    this.settle(true);
  }

  /** Closes the dialog as if the user had pressed cancel (also used by the Android back button). */
  dismiss(): void {
    this.settle(false);
  }

  private settle(confirmed: boolean): void {
    const current = this.pending();
    this.pending.set(null);
    current?.resolve(confirmed);
  }
}
