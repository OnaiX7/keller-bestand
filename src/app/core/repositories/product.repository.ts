import { inject, Injectable } from '@angular/core';
import { KellerDatabase } from '../database/keller-database';
import { liveQuerySignal } from '../database/live-query-signal';
import { Product, ProductDetails, ProductDraft } from '../models/product.model';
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
    return this.db.products.add({
      ...normalizeDetails(draft),
      quantity: clampQuantity(draft.quantity),
    });
  }

  /** Updates name, description and category. The quantity is deliberately left untouched. */
  async update(id: number, details: ProductDetails): Promise<void> {
    const updatedCount = await this.db.products.update(id, normalizeDetails(details));
    if (updatedCount === 0) {
      throw new Error(`Product ${id} does not exist.`);
    }
  }

  remove(id: number): Promise<void> {
    return this.db.products.delete(id);
  }

  /**
   * Reads, clamps and writes the quantity in one transaction so rapid taps never lose an update
   * and the stock can never become negative. Returns the new quantity.
   */
  adjustQuantity(id: number, delta: number): Promise<number> {
    return this.db.transaction('rw', this.db.products, async () => {
      const product = await this.db.products.get(id);
      if (!product) {
        throw new Error(`Product ${id} does not exist.`);
      }
      const quantity = applyQuantityDelta(product.quantity, delta);
      await this.db.products.update(id, { quantity });
      return quantity;
    });
  }
}

function normalizeDetails(details: ProductDetails): ProductDetails {
  return {
    name: details.name.trim(),
    description: details.description.trim(),
    categoryId: details.categoryId,
  };
}
