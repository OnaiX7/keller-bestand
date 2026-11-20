import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MAX_QUANTITY, MIN_QUANTITY } from '../../../core/constants/app.constants';
import { IconComponent } from '../icon/icon.component';

/** Presentational plus/minus control. It only reports taps; the parent decides what happens. */
@Component({
  selector: 'app-quantity-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <div class="stepper" [class.stepper--large]="size() === 'large'">
      <button
        type="button"
        class="stepper__button"
        [disabled]="quantity() <= minQuantity"
        [attr.aria-label]="'Menge verringern: ' + label()"
        (click)="decrement.emit()"
      >
        <app-icon name="minus" />
      </button>
      <output class="stepper__value" aria-live="polite">{{ quantity() }}</output>
      <button
        type="button"
        class="stepper__button"
        [disabled]="quantity() >= maxQuantity"
        [attr.aria-label]="'Menge erhöhen: ' + label()"
        (click)="increment.emit()"
      >
        <app-icon name="plus" />
      </button>
    </div>
  `,
  styleUrl: './quantity-stepper.component.scss',
})
export class QuantityStepperComponent {
  readonly quantity = input.required<number>();
  /** Accessible name of the thing being counted, e.g. the product name. */
  readonly label = input('');
  readonly size = input<'compact' | 'large'>('compact');

  readonly increment = output();
  readonly decrement = output();

  protected readonly minQuantity = MIN_QUANTITY;
  protected readonly maxQuantity = MAX_QUANTITY;
}
