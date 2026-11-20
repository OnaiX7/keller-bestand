export interface Product {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  quantity: number;
}

/** A product before it has been persisted (no id yet). */
export type ProductDraft = Omit<Product, 'id'>;
