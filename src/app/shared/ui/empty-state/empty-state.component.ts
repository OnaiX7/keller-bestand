import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state">
      <span class="empty-state__emoji" aria-hidden="true">{{ emoji() }}</span>
      <p class="empty-state__title">{{ title() }}</p>
      @if (hint()) {
        <p class="empty-state__hint">{{ hint() }}</p>
      }
      <ng-content />
    </div>
  `,
  styles: `
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-5) var(--space-4);
      text-align: center;
    }

    .empty-state__emoji {
      font-size: 3rem;
      line-height: 1;
    }

    .empty-state__title {
      font-size: 1.125rem;
      font-weight: 700;
    }

    .empty-state__hint {
      color: var(--color-text-muted);
    }
  `,
})
export class EmptyStateComponent {
  readonly emoji = input.required<string>();
  readonly title = input.required<string>();
  readonly hint = input('');
}
