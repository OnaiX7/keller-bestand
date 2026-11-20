import { inject, Injectable, InjectionToken } from '@angular/core';
import Dexie, { EntityTable } from 'dexie';
import { DATABASE_NAME } from '../constants/app.constants';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';

export interface MetaEntry {
  key: string;
  value: unknown;
}

/** Overridable so tests can run each case against its own isolated database. */
export const DATABASE_NAME_TOKEN = new InjectionToken<string>('DATABASE_NAME_TOKEN', {
  providedIn: 'root',
  factory: () => DATABASE_NAME,
});

@Injectable({ providedIn: 'root' })
export class KellerDatabase extends Dexie {
  // `declare` keeps ES2022 class fields from overwriting the tables Dexie defines itself.
  declare readonly products: EntityTable<Product, 'id'>;
  declare readonly categories: EntityTable<Category, 'id'>;
  declare readonly meta: EntityTable<MetaEntry, 'key'>;

  constructor() {
    super(inject(DATABASE_NAME_TOKEN));
    this.version(1).stores({
      products: '++id, categoryId',
      categories: '++id',
      meta: 'key',
    });
  }
}
