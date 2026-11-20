import { TestBed } from '@angular/core/testing';
import { BACKUP_FORMAT, BACKUP_VERSION } from '../constants/app.constants';
import { KellerDatabase } from '../database/keller-database';
import { InvalidBackupError } from '../errors/invalid-backup.error';
import { provideIsolatedDatabase } from '../testing/test-database';
import { BackupService, parseBackup } from './backup.service';

function backupJson(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: '2026-01-01T00:00:00.000Z',
    categories: [{ id: 1, name: 'Pasta', emoji: '🍝' }],
    products: [{ id: 1, name: 'Penne', description: '', categoryId: 1, quantity: 4 }],
    ...overrides,
  });
}

describe('BackupService', () => {
  let backup: BackupService;
  let db: KellerDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideIsolatedDatabase()] });
    backup = TestBed.inject(BackupService);
    db = TestBed.inject(KellerDatabase);
  });

  afterEach(async () => {
    TestBed.resetTestingModule();
    await db.delete();
  });

  it('exports and re-imports the complete data set unchanged', async () => {
    await db.categories.bulkAdd([
      { id: 1, name: 'Pasta', emoji: '🍝' },
      { id: 2, name: 'Getränke', emoji: '🥤' },
    ]);
    await db.products.bulkAdd([
      { id: 1, name: 'Penne', description: 'Vollkorn', categoryId: 1, quantity: 3 },
      { id: 2, name: 'Wasser', description: '', categoryId: 2, quantity: 12 },
    ]);
    const exported = await backup.exportAsJson();

    await db.products.clear();
    await db.categories.clear();
    await backup.restore(parseBackup(exported));

    expect(await db.categories.toArray()).toHaveLength(2);
    expect(await db.products.get(1)).toEqual({
      id: 1,
      name: 'Penne',
      description: 'Vollkorn',
      categoryId: 1,
      quantity: 3,
    });
    expect((await backup.createBackup()).products).toHaveLength(2);
  });

  it('overwrites existing data on import', async () => {
    await db.categories.add({ name: 'Alt', emoji: '📦' });

    await backup.restore(parseBackup(backupJson()));

    expect((await db.categories.toArray()).map((category) => category.name)).toEqual(['Pasta']);
  });

  it('keeps existing data when the import fails halfway', async () => {
    await db.categories.add({ id: 7, name: 'Behalten', emoji: '📦' });
    // The duplicate key makes the second bulkAdd fail inside the transaction.
    const broken = {
      ...parseBackup(backupJson()),
      products: [
        { id: 1, name: 'A', description: '', categoryId: 1, quantity: 1 },
        { id: 1, name: 'B', description: '', categoryId: 1, quantity: 1 },
      ],
    };

    await expect(backup.restore(broken)).rejects.toThrow();

    expect((await db.categories.toArray()).map((category) => category.name)).toEqual(['Behalten']);
  });
});

describe('parseBackup', () => {
  it('accepts a valid backup', () => {
    const parsed = parseBackup(backupJson());

    expect(parsed.categories).toHaveLength(1);
    expect(parsed.products[0].quantity).toBe(4);
  });

  it.each([
    ['broken JSON', '{nope'],
    ['a foreign JSON file', JSON.stringify({ hello: 'world' })],
    ['an unsupported version', backupJson({ version: 99 })],
    ['missing products list', backupJson({ products: undefined })],
    ['a product without name', backupJson({ products: [{ id: 1, categoryId: 1, quantity: 1 }] })],
    [
      'a product with an unknown category',
      backupJson({
        products: [{ id: 1, name: 'X', description: '', categoryId: 42, quantity: 1 }],
      }),
    ],
    [
      'duplicate category ids',
      backupJson({
        categories: [
          { id: 1, name: 'A', emoji: '🍝' },
          { id: 1, name: 'B', emoji: '🍝' },
        ],
      }),
    ],
  ])('rejects %s', (_label, json) => {
    expect(() => parseBackup(json)).toThrow(InvalidBackupError);
  });

  it('clamps negative quantities from edited files to zero', () => {
    const parsed = parseBackup(
      backupJson({
        products: [{ id: 1, name: 'X', description: '', categoryId: 1, quantity: -3 }],
      }),
    );

    expect(parsed.products[0].quantity).toBe(0);
  });
});
