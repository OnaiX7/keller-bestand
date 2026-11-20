import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FALLBACK_CATEGORY_EMOJI,
  FALLBACK_CATEGORY_NAME,
} from '../../core/constants/app.constants';
import { QuantityStepperComponent } from '../../shared/ui/quantity-stepper/quantity-stepper.component';
import { InventoryItem } from './inventory.model';

/** One row of the inventory list. Purely presentational: taps are reported to the parent. */
@Component({
  selector: 'app-product-list-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, QuantityStepperComponent],
  template: `
    <article class="item card">
      <a class="item__main" [routerLink]="['/products', item().product.id, 'edit']">
        <span class="item__emoji" aria-hidden="true">{{ emoji }}</span>
        <span class="item__text">
          <span class="item__name">{{ item().product.name }}</span>
          <span class="item__meta">{{ categoryName }}</span>
          @if (item().product.description) {
            <span class="item__meta item__meta--description">{{ item().product.description }}</span>
          }
        </span>
      </a>
      <app-quantity-stepper
        [quantity]="item().product.quantity"
        [label]="item().product.name"
        (increment)="increment.emit()"
        (decrement)="decrement.emit()"
      />
    </article>
  `,
  styleUrl: './product-list-item.component.scss',
})
export class ProductListItemComponent {
  readonly item = input.required<InventoryItem>();

  readonly increment = output();
  readonly decrement = output();

  protected get emoji(): string {
    return this.item().category?.emoji ?? FALLBACK_CATEGORY_EMOJI;
  }

  protected get categoryName(): string {
    return this.item().category?.name ?? FALLBACK_CATEGORY_NAME;
  }
}
