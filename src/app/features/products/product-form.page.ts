import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  MAX_PRODUCT_DESCRIPTION_LENGTH,
  MAX_PRODUCT_NAME_LENGTH,
  MAX_QUANTITY,
  MIN_QUANTITY,
  QUANTITY_STEP,
} from '../../core/constants/app.constants';
import { CategoryRepository } from '../../core/repositories/category.repository';
import { ProductRepository } from '../../core/repositories/product.repository';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { NavigationService } from '../../core/services/navigation.service';
import { notBlank } from '../../shared/forms/not-blank.validator';
import { NoticeComponent } from '../../shared/ui/notice/notice.component';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { QuantityStepperComponent } from '../../shared/ui/quantity-stepper/quantity-stepper.component';

type LoadStatus = 'loading' | 'ready' | 'not-found' | 'error';

/**
 * Create or edit a product. In edit mode the quantity is changed with the large plus/minus
 * buttons and saved immediately, exactly like in the list.
 */
@Component({
  selector: 'app-product-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    PageHeaderComponent,
    NoticeComponent,
    QuantityStepperComponent,
  ],
  templateUrl: './product-form.page.html',
  styleUrl: './product-form.page.scss',
})
export class ProductFormPage implements OnInit {
  /** Route parameter; absent when creating a new product. */
  readonly id = input<string>();

  private readonly productRepository = inject(ProductRepository);
  private readonly categoryRepository = inject(CategoryRepository);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly navigation = inject(NavigationService);

  protected readonly maxNameLength = MAX_PRODUCT_NAME_LENGTH;
  protected readonly maxDescriptionLength = MAX_PRODUCT_DESCRIPTION_LENGTH;
  protected readonly minQuantity = MIN_QUANTITY;
  protected readonly maxQuantity = MAX_QUANTITY;
  protected readonly quantityStep = QUANTITY_STEP;

  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank, Validators.maxLength(MAX_PRODUCT_NAME_LENGTH)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(MAX_PRODUCT_DESCRIPTION_LENGTH)],
    }),
    categoryId: new FormControl<number | null>(null, { validators: [Validators.required] }),
    // Only used when creating; in edit mode the quantity is managed by the stepper.
    quantity: new FormControl<number | null>(MIN_QUANTITY, {
      validators: [
        Validators.required,
        Validators.min(MIN_QUANTITY),
        Validators.max(MAX_QUANTITY),
        Validators.pattern(/^\d+$/),
      ],
    }),
  });

  protected readonly categories = this.categoryRepository.state;
  protected readonly loadStatus = signal<LoadStatus>('loading');
  protected readonly quantity = signal(MIN_QUANTITY);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly productId = computed(() => {
    const id = Number(this.id());
    return Number.isInteger(id) && id > 0 ? id : null;
  });
  protected readonly isEditMode = computed(() => this.id() !== undefined);

  async ngOnInit(): Promise<void> {
    if (!this.isEditMode()) {
      this.loadStatus.set('ready');
      return;
    }
    await this.loadProduct();
  }

  protected async save(): Promise<void> {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, description, categoryId, quantity } = this.form.getRawValue();
    if (categoryId === null) {
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);
    try {
      const productId = this.productId();
      if (this.isEditMode() && productId !== null) {
        await this.productRepository.update(productId, { name, description, categoryId });
      } else {
        await this.productRepository.add({
          name,
          description,
          categoryId,
          quantity: quantity ?? MIN_QUANTITY,
        });
      }
      this.navigation.goBack();
    } catch {
      this.errorMessage.set('Das Produkt konnte nicht gespeichert werden.');
      this.saving.set(false);
    }
  }

  protected async changeQuantity(delta: number): Promise<void> {
    const productId = this.productId();
    if (productId === null) {
      return;
    }
    this.errorMessage.set(null);
    try {
      this.quantity.set(await this.productRepository.adjustQuantity(productId, delta));
    } catch {
      this.errorMessage.set('Die Menge konnte nicht gespeichert werden.');
    }
  }

  protected async deleteProduct(): Promise<void> {
    const productId = this.productId();
    if (productId === null) {
      return;
    }
    const confirmed = await this.confirmDialog.confirm({
      title: 'Produkt löschen?',
      message: `„${this.form.controls.name.value}“ wird endgültig gelöscht.`,
      confirmLabel: 'Löschen',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }
    try {
      await this.productRepository.remove(productId);
      this.navigation.goBack();
    } catch {
      this.errorMessage.set('Das Produkt konnte nicht gelöscht werden.');
    }
  }

  protected cancel(): void {
    this.navigation.goBack();
  }

  private async loadProduct(): Promise<void> {
    const productId = this.productId();
    if (productId === null) {
      this.loadStatus.set('not-found');
      return;
    }
    try {
      const product = await this.productRepository.getById(productId);
      if (!product) {
        this.loadStatus.set('not-found');
        return;
      }
      this.form.patchValue(product);
      this.quantity.set(product.quantity);
      this.loadStatus.set('ready');
    } catch {
      this.loadStatus.set('error');
    }
  }
}
