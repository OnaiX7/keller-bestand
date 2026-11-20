import { TestBed } from '@angular/core/testing';
import { KellerDatabase } from '../database/keller-database';
import { ProductDraft } from '../models/product.model';
import { provideIsolatedDatabase } from '../testing/test-database';
import { ProductRepository } from './product.repository';

const BASE_DRAFT: ProductDraft = { name: 'Spaghetti', description: '', categoryId: 1, quantity: 2 };

describe('ProductRepository', () => {
  let repository: ProductRepository;
  let db: KellerDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideIsolatedDatabase()] });
    repository = TestBed.inject(ProductRepository);
    db = TestBed.inject(KellerDatabase);
  });

  afterEach(async () => {
    TestBed.resetTestingModule();
    await db.delete();
  });

  async function quantityOf(id: number): Promise<number | undefined> {
    return (await repository.getById(id))?.quantity;
  }

  it('stores a trimmed product', async () => {
    const id = await repository.add({ ...BASE_DRAFT, name: '  Penne  ', description: ' rigate ' });

    expect(await repository.getById(id)).toEqual({
      id,
      name: 'Penne',
      description: 'rigate',
      categoryId: 1,
      quantity: 2,
    });
  });

  describe('adjustQuantity', () => {
    it('increases the quantity by one and returns the new value', async () => {
      const id = await repository.add(BASE_DRAFT);

      const result = await repository.adjustQuantity(id, 1);

      expect(result).toBe(3);
      expect(await quantityOf(id)).toBe(3);
    });

    it('decreases the quantity by one', async () => {
      const id = await repository.add(BASE_DRAFT);

      await repository.adjustQuantity(id, -1);

      expect(await quantityOf(id)).toBe(1);
    });

    it('never goes below zero', async () => {
      const id = await repository.add({ ...BASE_DRAFT, quantity: 0 });

      await repository.adjustQuantity(id, -1);

      expect(await quantityOf(id)).toBe(0);
    });

    it('applies rapid consecutive changes without losing any', async () => {
      const id = await repository.add({ ...BASE_DRAFT, quantity: 0 });

      await Promise.all([1, 2, 3, 4, 5].map(() => repository.adjustQuantity(id, 1)));

      expect(await quantityOf(id)).toBe(5);
    });
  });

  it('clamps a negative start quantity to zero', async () => {
    const id = await repository.add({ ...BASE_DRAFT, quantity: -4 });

    expect(await quantityOf(id)).toBe(0);
  });

  it('updates the details of a product but keeps its quantity', async () => {
    const id = await repository.add({ ...BASE_DRAFT, quantity: 7 });

    await repository.update(id, { name: 'Tagliatelle', description: 'frisch', categoryId: 3 });

    expect(await repository.getById(id)).toEqual({
      id,
      name: 'Tagliatelle',
      description: 'frisch',
      categoryId: 3,
      quantity: 7,
    });
  });

  it('rejects updating a product that does not exist', async () => {
    await expect(
      repository.update(999, { name: 'X', description: '', categoryId: 1 }),
    ).rejects.toThrow();
  });

  it('rejects changing the quantity of a product that does not exist', async () => {
    await expect(repository.adjustQuantity(999, 1)).rejects.toThrow();
  });

  it('removes a product', async () => {
    const id = await repository.add(BASE_DRAFT);

    await repository.remove(id);

    expect(await repository.getById(id)).toBeUndefined();
  });

  it('exposes products sorted by name, ignoring case and umlauts order', async () => {
    await repository.add({ ...BASE_DRAFT, name: 'zucker' });
    await repository.add({ ...BASE_DRAFT, name: 'Äpfel' });
    await repository.add({ ...BASE_DRAFT, name: 'Basilikum' });

    await vi.waitFor(() => {
      const state = repository.state();
      expect(state.status).toBe('ready');
      if (state.status === 'ready') {
        expect(state.data.map((product) => product.name)).toEqual(['Äpfel', 'Basilikum', 'zucker']);
      }
    });
  });
});
