import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category } from '../../core/models/category.model';
import { formatCount } from '../../core/utils/format-count';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/** One row of the category list. Purely presentational. */
@Component({
  selector: 'app-category-list-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent],
  template: `
    <article class="item card">
      <a class="item__main" [routerLink]="['/categories', category().id, 'edit']">
        <span class="item__emoji" aria-hidden="true">{{ category().emoji }}</span>
        <span class="item__text">
          <span class="item__name">{{ category().name }}</span>
          <span class="item__meta">{{ usageLabel() }}</span>
        </span>
      </a>
      <button
        type="button"
        class="item__delete"
        [attr.aria-label]="'Art löschen: ' + category().name"
        (click)="delete.emit()"
      >
        <app-icon name="trash" />
      </button>
    </article>
  `,
  styles: `
    .item {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3);
    }

    .item__main {
      flex: 1;
      min-width: 0;
      min-height: var(--touch-size);
      display: flex;
      align-items: center;
      gap: var(--space-3);
      color: inherit;
      text-decoration: none;
    }

    .item__emoji {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--touch-size);
      height: var(--touch-size);
      border-radius: var(--radius-pill);
      background: var(--color-surface-alt);
      font-size: 1.5rem;
    }

    .item__text {
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .item__name {
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .item__meta {
      font-size: 0.875rem;
      color: var(--color-text-muted);
    }

    .item__delete {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: var(--touch-size);
      height: var(--touch-size);
      border: 0;
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--color-danger);
    }
  `,
})
export class CategoryListItemComponent {
  readonly category = input.required<Category>();
  readonly productCount = input(0);

  readonly delete = output();

  protected readonly usageLabel = computed(() =>
    formatCount(this.productCount(), 'Produkt', 'Produkte'),
  );
}
