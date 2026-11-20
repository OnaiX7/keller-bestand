import { inject, Injectable } from '@angular/core';
import { BACKUP_FORMAT, BACKUP_VERSION } from '../constants/app.constants';
import { KellerDatabase } from '../database/keller-database';
import { InvalidBackupError } from '../errors/invalid-backup.error';
import { BackupFile } from '../models/backup.model';
import { Category } from '../models/category.model';
import { Product } from '../models/product.model';
import { clampQuantity } from '../utils/quantity';

@Injectable({ providedIn: 'root' })
export class BackupService {
  private readonly db = inject(KellerDatabase);

  async createBackup(): Promise<BackupFile> {
    const [categories, products] = await Promise.all([
      this.db.categories.toArray(),
      this.db.products.toArray(),
    ]);
    return {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      categories,
      products,
    };
  }

  async exportAsJson(): Promise<string> {
    return JSON.stringify(await this.createBackup(), null, 2);
  }

  /** Replaces ALL existing data with the backup in a single transaction (all or nothing). */
  restore(backup: BackupFile): Promise<void> {
    return this.db.transaction('rw', this.db.categories, this.db.products, async () => {
      await this.db.products.clear();
      await this.db.categories.clear();
      await this.db.categories.bulkAdd(backup.categories);
      await this.db.products.bulkAdd(backup.products);
    });
  }

  async restoreFromJson(json: string): Promise<BackupFile> {
    const backup = parseBackup(json);
    await this.restore(backup);
    return backup;
  }
}

export function parseBackup(json: string): BackupFile {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    throw new InvalidBackupError('Die Datei enthält kein gültiges JSON.');
  }

  if (!isRecord(data) || data['format'] !== BACKUP_FORMAT) {
    throw new InvalidBackupError('Das ist keine Backup-Datei von Keller Bestand.');
  }
  if (data['version'] !== BACKUP_VERSION) {
    throw new InvalidBackupError('Diese Backup-Version wird von der App nicht unterstützt.');
  }

  const categories = parseList(data['categories'], 'Arten', parseCategory);
  const products = parseList(data['products'], 'Produkte', parseProduct);
  assertUniqueIds(categories, 'Arten');
  assertUniqueIds(products, 'Produkte');
  assertCategoryReferences(products, categories);

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: typeof data['exportedAt'] === 'string' ? data['exportedAt'] : '',
    categories,
    products,
  };
}

function parseList<T>(value: unknown, label: string, parseItem: (item: unknown) => T): T[] {
  if (!Array.isArray(value)) {
    throw new InvalidBackupError(`Die Liste „${label}“ fehlt in der Backup-Datei.`);
  }
  return value.map(parseItem);
}

function parseCategory(item: unknown): Category {
  if (
    !isRecord(item) ||
    !isId(item['id']) ||
    !isNonEmptyString(item['name']) ||
    !isNonEmptyString(item['emoji'])
  ) {
    throw new InvalidBackupError('Die Backup-Datei enthält eine ungültige Art.');
  }
  return { id: item['id'], name: item['name'], emoji: item['emoji'] };
}

function parseProduct(item: unknown): Product {
  if (
    !isRecord(item) ||
    !isId(item['id']) ||
    !isId(item['categoryId']) ||
    !isNonEmptyString(item['name']) ||
    typeof item['description'] !== 'string' ||
    typeof item['quantity'] !== 'number'
  ) {
    throw new InvalidBackupError('Die Backup-Datei enthält ein ungültiges Produkt.');
  }
  return {
    id: item['id'],
    name: item['name'],
    description: item['description'],
    categoryId: item['categoryId'],
    quantity: clampQuantity(item['quantity']),
  };
}

function assertUniqueIds(items: { id: number }[], label: string): void {
  if (new Set(items.map((item) => item.id)).size !== items.length) {
    throw new InvalidBackupError(`Die Liste „${label}“ enthält doppelte IDs.`);
  }
}

function assertCategoryReferences(products: Product[], categories: Category[]): void {
  const categoryIds = new Set(categories.map((category) => category.id));
  if (products.some((product) => !categoryIds.has(product.categoryId))) {
    throw new InvalidBackupError('Ein Produkt verweist auf eine nicht vorhandene Art.');
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}
