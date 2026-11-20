import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Category } from '../../core/models/category.model';

/** Horizontally scrollable chips for filtering the list by category. */
@Component({
  selector: 'app-category-filter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="chips" role="group" aria-label="Nach Art filtern">
      <button
        type="button"
        class="chip"
        [attr.aria-pressed]="selectedId() === null"
        (click)="selected.emit(null)"
      >
        Alle
      </button>
      @for (category of categories(); track category.id) {
        <button
          type="button"
          class="chip"
          [attr.aria-pressed]="selectedId() === category.id"
          (click)="selected.emit(category.id)"
        >
          <span aria-hidden="true">{{ category.emoji }}</span> {{ category.name }}
        </button>
      }
    </div>
  `,
  styles: `
    .chips {
      display: flex;
      gap: var(--space-2);
      overflow-x: auto;
      padding-bottom: var(--space-1);
      scrollbar-width: none;
    }

    .chip {
      flex: none;
      min-height: var(--touch-size);
      padding: 0 var(--space-4);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-pill);
      background: var(--color-surface);
      font-weight: 600;
      white-space: nowrap;

      &[aria-pressed='true'] {
        background: var(--color-primary);
        border-color: var(--color-primary);
        color: var(--color-on-primary);
      }
    }
  `,
})
export class CategoryFilterComponent {
  readonly categories = input.required<readonly Category[]>();
  readonly selectedId = input<number | null>(null);
  readonly selected = output<number | null>();
}
