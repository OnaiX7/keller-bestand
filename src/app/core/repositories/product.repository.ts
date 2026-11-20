import { inject, Injectable } from '@angular/core';
import { KellerDatabase } from '../database/keller-database';
import { liveQuerySignal } from '../database/live-query-signal';
import { Product, ProductDraft } from '../models/product.model';
import { applyQuantityDelta, clampQuantity } from '../utils/quantity';
import { sortByName } from '../utils/sort';

@Injectable({ providedIn: 'root' })
export class ProductRepository {
  private readonly db = inject(KellerDatabase);

  /** All products sorted by name; updates automatically when the data changes. */
  readonly state = liveQuerySignal(async () => sortByName(await this.db.products.toArray()));

  getById(id: number): Promise<Product | undefined> {
    return this.db.products.get(id);
  }

  add(draft: ProductDraft): Promise<number> {
    return this.db.products.add(normalizeDraft(draft));
  }

  async update(id: number, draft: ProductDraft): Promise<void> {
    const updatedCount = await this.db.products.update(id, normalizeDraft(draft));
    if (updatedCount === 0) {
      throw new Error(`Product ${id} does not exist.`);
    }
  }

  remove(id: number): Promise<void> {
    return this.db.products.delete(id);
  }

  /**
   * Changes the quantity atomically so rapid taps never lose an update, and clamps the result
   * so the stock can never become negative.
   */
  async adjustQuantity(id: number, delta: number): Promise<void> {
    await this.db.products
      .where('id')
      .equals(id)
      .modify((product) => {
        product.quantity = applyQuantityDelta(product.quantity, delta);
      });
  }

  countByCategory(categoryId: number): Promise<number> {
    return this.db.products.where('categoryId').equals(categoryId).count();
  }
}

function normalizeDraft(draft: ProductDraft): ProductDraft {
  return {
    name: draft.name.trim(),
    description: draft.description.trim(),
    categoryId: draft.categoryId,
    quantity: clampQuantity(draft.quantity),
  };
}
