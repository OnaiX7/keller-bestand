import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { buildInventoryItems, filterInventory } from './inventory-filter';

const PASTA: Category = { id: 1, name: 'Pasta', emoji: '🍝' };
const DRINKS: Category = { id: 2, name: 'Getränke', emoji: '🥤' };

const PRODUCTS: Product[] = [
  { id: 1, name: 'Penne', description: 'Vollkorn', categoryId: 1, quantity: 3 },
  { id: 2, name: 'Äpfelsaft', description: '', categoryId: 2, quantity: 6 },
];

describe('inventory filter', () => {
  const items = buildInventoryItems(PRODUCTS, [PASTA, DRINKS]);

  it('attaches the matching category to each product', () => {
    expect(items.map((item) => item.category?.name)).toEqual(['Pasta', 'Getränke']);
  });

  it('keeps products with an unknown category instead of dropping them', () => {
    const orphan = buildInventoryItems([{ ...PRODUCTS[0], categoryId: 99 }], [PASTA]);

    expect(orphan).toHaveLength(1);
    expect(orphan[0].category).toBeUndefined();
  });

  it('returns everything without query and category', () => {
    expect(filterInventory(items, { query: '', categoryId: null })).toHaveLength(2);
  });

  it('ignores case and accents in the search', () => {
    const result = filterInventory(items, { query: ' APFEL ', categoryId: null });

    expect(result.map((item) => item.product.name)).toEqual(['Äpfelsaft']);
  });

  it('also searches description and category name', () => {
    expect(filterInventory(items, { query: 'vollkorn', categoryId: null })).toHaveLength(1);
    expect(filterInventory(items, { query: 'getränke', categoryId: null })).toHaveLength(1);
  });

  it('filters by category', () => {
    const result = filterInventory(items, { query: '', categoryId: 1 });

    expect(result.map((item) => item.product.name)).toEqual(['Penne']);
  });

  it('combines search and category', () => {
    expect(filterInventory(items, { query: 'saft', categoryId: 1 })).toEqual([]);
  });
});
