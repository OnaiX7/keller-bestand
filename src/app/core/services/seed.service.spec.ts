import { TestBed } from '@angular/core/testing';
import { DEFAULT_CATEGORIES } from '../data/default-categories';
import { KellerDatabase } from '../database/keller-database';
import { provideIsolatedDatabase } from '../testing/test-database';
import { SeedService } from './seed.service';

describe('SeedService', () => {
  let seed: SeedService;
  let db: KellerDatabase;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideIsolatedDatabase()] });
    seed = TestBed.inject(SeedService);
    db = TestBed.inject(KellerDatabase);
  });

  afterEach(async () => {
    TestBed.resetTestingModule();
    await db.delete();
  });

  it('creates the default categories on first start', async () => {
    await seed.seedDefaultCategories();

    const stored = await db.categories.toArray();
    expect(stored.map(({ name, emoji }) => ({ name, emoji }))).toEqual([...DEFAULT_CATEGORIES]);
  });

  it('is idempotent when run several times', async () => {
    await seed.seedDefaultCategories();
    await seed.seedDefaultCategories();
    await Promise.all([seed.seedDefaultCategories(), seed.seedDefaultCategories()]);

    expect(await db.categories.count()).toBe(DEFAULT_CATEGORIES.length);
  });

  it('does not bring back categories the user deleted', async () => {
    await seed.seedDefaultCategories();
    const [first] = await db.categories.toArray();
    await db.categories.delete(first.id);

    await seed.seedDefaultCategories();

    expect(await db.categories.count()).toBe(DEFAULT_CATEGORIES.length - 1);
  });
});
