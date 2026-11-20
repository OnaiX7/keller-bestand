import { inject, Injectable } from '@angular/core';
import { SEEDED_META_KEY } from '../constants/app.constants';
import { DEFAULT_CATEGORIES } from '../data/default-categories';
import { KellerDatabase } from '../database/keller-database';

@Injectable({ providedIn: 'root' })
export class SeedService {
  private readonly db = inject(KellerDatabase);

  /**
   * Creates the default categories on first start only. A persistent flag (instead of checking
   * for an empty table) ensures categories the user deleted on purpose never come back.
   */
  seedDefaultCategories(): Promise<void> {
    return this.db.transaction('rw', this.db.categories, this.db.meta, async () => {
      const alreadySeeded = await this.db.meta.get(SEEDED_META_KEY);
      if (alreadySeeded) {
        return;
      }
      await this.db.categories.bulkAdd(DEFAULT_CATEGORIES.map((category) => ({ ...category })));
      await this.db.meta.put({ key: SEEDED_META_KEY, value: true });
    });
  }
}
