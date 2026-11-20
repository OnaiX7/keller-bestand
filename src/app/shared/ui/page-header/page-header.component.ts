import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <header class="header">
      @if (showBack()) {
        <button type="button" class="header__back" aria-label="Zurück" (click)="back.emit()">
          <app-icon name="back" />
        </button>
      }
      <h1 class="header__title">{{ title() }}</h1>
    </header>
  `,
  styles: `
    .header {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      align-items: center;
      gap: var(--space-2);
      min-height: calc(var(--header-height) + var(--safe-top));
      padding: var(--safe-top) var(--space-4) 0;
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
    }

    .header__title {
      font-size: 1.25rem;
      font-weight: 700;
    }

    .header__back {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--touch-size);
      height: var(--touch-size);
      margin-left: calc(var(--space-2) * -1);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--color-text);
    }
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly showBack = input(false);
  readonly back = output();
}
