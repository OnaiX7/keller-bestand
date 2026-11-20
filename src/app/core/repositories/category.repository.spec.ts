import { TestBed } from '@angular/core/testing';
import { KellerDatabase } from '../database/keller-database';
import { CategoryInUseError } from '../errors/category-in-use.error';
import { provideIsolatedDatabase } from '../testing/test-database';
import { CategoryRepository } from './category.repository';
import { ProductRepository } from './product.repository';

describe('CategoryRepository', () => {
  let categories: CategoryRepository;
  let products: ProductRepository;
  let db: KellerDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideIsolatedDatabase()] });
    categories = TestBed.inject(CategoryRepository);
    products = TestBed.inject(ProductRepository);
    db = TestBed.inject(KellerDatabase);
  });

  afterEach(async () => {
    TestBed.resetTestingModule();
    await db.delete();
  });

  it('creates and edits a category', async () => {
    const id = await categories.add({ name: '  Obst ', emoji: '🍎' });
    await categories.update(id, { name: 'Früchte', emoji: '🍐' });

    expect(await categories.getById(id)).toEqual({ id, name: 'Früchte', emoji: '🍐' });
  });

  it('deletes a category that no product uses', async () => {
    const id = await categories.add({ name: 'Obst', emoji: '🍎' });

    await categories.remove(id);

    expect(await categories.getById(id)).toBeUndefined();
  });

  describe('delete protection', () => {
    it('refuses to delete a category that products still use', async () => {
      const id = await categories.add({ name: 'Pasta', emoji: '🍝' });
      await products.add({ name: 'Penne', description: '', categoryId: id, quantity: 1 });
      await products.add({ name: 'Fusilli', description: '', categoryId: id, quantity: 1 });

      const deletion = categories.remove(id);

      await expect(deletion).rejects.toBeInstanceOf(CategoryInUseError);
      await expect(deletion).rejects.toMatchObject({ categoryName: 'Pasta', productCount: 2 });
      expect(await categories.getById(id)).toBeDefined();
    });

    it('allows deletion again once the last product was removed', async () => {
      const categoryId = await categories.add({ name: 'Pasta', emoji: '🍝' });
      const productId = await products.add({
        name: 'Penne',
        description: '',
        categoryId,
        quantity: 1,
      });
      await products.remove(productId);

      await categories.remove(categoryId);

      expect(await categories.getById(categoryId)).toBeUndefined();
    });
  });
});
