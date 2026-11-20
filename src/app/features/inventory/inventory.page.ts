import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { QUANTITY_STEP } from '../../core/constants/app.constants';
import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { CategoryRepository } from '../../core/repositories/category.repository';
import { ProductRepository } from '../../core/repositories/product.repository';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { FabComponent } from '../../shared/ui/fab/fab.component';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { NoticeComponent } from '../../shared/ui/notice/notice.component';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { CategoryFilterComponent } from './category-filter.component';
import { buildInventoryItems, filterInventory } from './inventory-filter';
import { InventoryItem } from './inventory.model';
import { ProductListItemComponent } from './product-list-item.component';

type InventoryView =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | {
      status: 'ready';
      categories: readonly Category[];
      totalCount: number;
      visibleItems: InventoryItem[];
    };

/** Home screen: searchable, filterable stock list with quick plus/minus buttons. */
@Component({
  selector: 'app-inventory-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    ProductListItemComponent,
    CategoryFilterComponent,
    EmptyStateComponent,
    NoticeComponent,
    FabComponent,
    IconComponent,
  ],
  templateUrl: './inventory.page.html',
  styleUrl: './inventory.page.scss',
})
export class InventoryPage {
  private readonly productRepository = inject(ProductRepository);
  private readonly categoryRepository = inject(CategoryRepository);

  protected readonly quantityStep = QUANTITY_STEP;
  protected readonly query = signal('');
  protected readonly categoryFilter = signal<number | null>(null);
  protected readonly actionError = signal<string | null>(null);

  protected readonly view = computed<InventoryView>(() => {
    const products = this.productRepository.state();
    const categories = this.categoryRepository.state();

    if (products.status === 'error') {
      return { status: 'error', message: products.message };
    }
    if (categories.status === 'error') {
      return { status: 'error', message: categories.message };
    }
    if (products.status === 'loading' || categories.status === 'loading') {
      return { status: 'loading' };
    }

    const items = buildInventoryItems(products.data, categories.data);
    return {
      status: 'ready',
      categories: categories.data,
      totalCount: items.length,
      visibleItems: filterInventory(items, {
        query: this.query(),
        categoryId: this.categoryFilter(),
      }),
    };
  });

  protected onSearchInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected resetFilters(): void {
    this.query.set('');
    this.categoryFilter.set(null);
  }

  protected async changeQuantity(product: Product, delta: number): Promise<void> {
    this.actionError.set(null);
    try {
      await this.productRepository.adjustQuantity(product.id, delta);
    } catch {
      this.actionError.set(`Die Menge von „${product.name}“ konnte nicht gespeichert werden.`);
    }
  }
}
