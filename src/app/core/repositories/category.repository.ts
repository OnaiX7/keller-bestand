import { inject, Injectable } from '@angular/core';
import { KellerDatabase } from '../database/keller-database';
import { liveQuerySignal } from '../database/live-query-signal';
import { CategoryInUseError } from '../errors/category-in-use.error';
import { Category, CategoryDraft } from '../models/category.model';

@Injectable({ providedIn: 'root' })
export class CategoryRepository {
  private readonly db = inject(KellerDatabase);

  /** All categories in creation order; updates automatically when the data changes. */
  readonly state = liveQuerySignal(() => this.db.categories.toArray());

  getById(id: number): Promise<Category | undefined> {
    return this.db.categories.get(id);
  }

  add(draft: CategoryDraft): Promise<number> {
    return this.db.categories.add(normalizeDraft(draft));
  }

  async update(id: number, draft: CategoryDraft): Promise<void> {
    const updatedCount = await this.db.categories.update(id, normalizeDraft(draft));
    if (updatedCount === 0) {
      throw new Error(`Category ${id} does not exist.`);
    }
  }

  /** Deletes a category unless products still use it. Check and delete share one transaction. */
  remove(id: number): Promise<void> {
    return this.db.transaction('rw', this.db.categories, this.db.products, async () => {
      const productCount = await this.db.products.where('categoryId').equals(id).count();
      if (productCount > 0) {
        const category = await this.db.categories.get(id);
        throw new CategoryInUseError(category?.name ?? '', productCount);
      }
      await this.db.categories.delete(id);
    });
  }
}

function normalizeDraft(draft: CategoryDraft): CategoryDraft {
  return { name: draft.name.trim(), emoji: draft.emoji };
}
