import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Inline message for errors, confirmations and hints. */
@Component({
  selector: 'app-notice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="'notice notice--' + kind()" [attr.role]="role()">
      <ng-content />
    </div>
  `,
  styles: `
    .notice {
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-md);
      border: 1px solid currentColor;
      font-weight: 600;
    }

    .notice--info {
      background: var(--color-primary-soft);
      color: var(--color-text);
      border-color: var(--color-primary);
    }

    .notice--error {
      background: var(--color-danger-soft);
      color: var(--color-danger);
    }

    .notice--success {
      background: var(--color-success-soft);
      color: var(--color-success);
    }
  `,
})
export class NoticeComponent {
  readonly kind = input<'info' | 'error' | 'success'>('info');
  protected readonly role = computed(() => (this.kind() === 'error' ? 'alert' : 'status'));
}
