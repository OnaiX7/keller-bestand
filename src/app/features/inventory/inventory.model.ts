import { Category } from '../../core/models/category.model';
import { Product } from '../../core/models/product.model';

/** A product together with its category, ready to be displayed. */
export interface InventoryItem {
  product: Product;
  /** Undefined only if the category data is inconsistent (e.g. hand-edited backup). */
  category: Category | undefined;
}

export interface InventoryFilter {
  query: string;
  categoryId: number | null;
}
