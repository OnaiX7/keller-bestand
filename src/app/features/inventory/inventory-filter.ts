import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';
import { InventoryFilter, InventoryItem } from './inventory.model';

export function buildInventoryItems(
  products: readonly Product[],
  categories: readonly Category[],
): InventoryItem[] {
  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  return products.map((product) => ({ product, category: categoriesById.get(product.categoryId) }));
}

/** Matches regardless of case and accents, so "apfel" finds "Äpfel". */
function normalize(text: string): string {
  return text.toLocaleLowerCase('de').normalize('NFD').replace(/\p{M}/gu, '');
}

export function filterInventory(
  items: readonly InventoryItem[],
  { query, categoryId }: InventoryFilter,
): InventoryItem[] {
  const needle = normalize(query.trim());
  return items.filter(({ product, category }) => {
    if (categoryId !== null && product.categoryId !== categoryId) {
      return false;
    }
    if (!needle) {
      return true;
    }
    const haystack = normalize(`${product.name} ${product.description} ${category?.name ?? ''}`);
    return haystack.includes(needle);
  });
}
