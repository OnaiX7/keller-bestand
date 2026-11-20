import {
  ChangeDetectionStrategy,
  Component,
  effect,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';

/** Renders the pending confirmation of ConfirmDialogService. Mount it once in the app shell. */
@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (dialog.options(); as options) {
      <div class="backdrop">
        <!-- Tapping outside the dialog cancels it -->
        <button
          type="button"
          class="backdrop__dismiss"
          tabindex="-1"
          aria-hidden="true"
          (click)="dialog.dismiss()"
        ></button>
        <div
          class="dialog card"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          aria-describedby="confirm-message"
          tabindex="-1"
          (keydown.escape)="dialog.dismiss()"
        >
          <h2 id="confirm-title">{{ options.title }}</h2>
          <p id="confirm-message">{{ options.message }}</p>
          <div class="actions">
            <button #cancelButton type="button" class="btn" (click)="dialog.dismiss()">
              {{ options.cancelLabel ?? 'Abbrechen' }}
            </button>
            <button
              type="button"
              class="btn"
              [class.btn--danger]="options.destructive"
              [class.btn--primary]="!options.destructive"
              (click)="dialog.accept()"
            >
              {{ options.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent {
  protected readonly dialog = inject(ConfirmDialogService);
  private readonly cancelButton = viewChild<ElementRef<HTMLButtonElement>>('cancelButton');

  constructor() {
    // Focus the safe choice first so an accidental Enter never confirms a deletion.
    effect(() => this.cancelButton()?.nativeElement.focus());
  }
}
