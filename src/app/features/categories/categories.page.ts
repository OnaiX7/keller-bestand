import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CategoryInUseError } from '../../core/errors/category-in-use.error';
import { Category } from '../../core/models/category.model';
import { CategoryRepository } from '../../core/repositories/category.repository';
import { ProductRepository } from '../../core/repositories/product.repository';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { formatCount } from '../../core/utils/format-count';
import { EmptyStateComponent } from '../../shared/ui/empty-state/empty-state.component';
import { FabComponent } from '../../shared/ui/fab/fab.component';
import { NoticeComponent } from '../../shared/ui/notice/notice.component';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { CategoryListItemComponent } from './category-list-item.component';

/** Lists all categories and handles deletion (with confirmation and in-use protection). */
@Component({
  selector: 'app-categories-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    CategoryListItemComponent,
    EmptyStateComponent,
    NoticeComponent,
    FabComponent,
  ],
  templateUrl: './categories.page.html',
  styleUrl: './categories.page.scss',
})
export class CategoriesPage {
  private readonly categoryRepository = inject(CategoryRepository);
  private readonly productRepository = inject(ProductRepository);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly categories = this.categoryRepository.state;
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly productCounts = computed(() => {
    const counts = new Map<number, number>();
    const products = this.productRepository.state();
    if (products.status === 'ready') {
      for (const { categoryId } of products.data) {
        counts.set(categoryId, (counts.get(categoryId) ?? 0) + 1);
      }
    }
    return counts;
  });

  protected async deleteCategory(category: Category): Promise<void> {
    this.errorMessage.set(null);
    const confirmed = await this.confirmDialog.confirm({
      title: 'Art löschen?',
      message: `Die Art „${category.name}“ wird gelöscht.`,
      confirmLabel: 'Löschen',
      destructive: true,
    });
    if (!confirmed) {
      return;
    }

    try {
      await this.categoryRepository.remove(category.id);
    } catch (error) {
      this.errorMessage.set(describeDeletionError(error, category));
    }
  }
}

function describeDeletionError(error: unknown, category: Category): string {
  if (error instanceof CategoryInUseError) {
    const usage = formatCount(error.productCount, 'Produkt', 'Produkte');
    return `„${category.name}“ kann nicht gelöscht werden: Es gehören noch ${usage} dazu. Ändere oder lösche zuerst diese Produkte.`;
  }
  return `„${category.name}“ konnte nicht gelöscht werden.`;
}
