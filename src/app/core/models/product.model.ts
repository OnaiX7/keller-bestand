export interface Product {
  id: number;
  name: string;
  description: string;
  categoryId: number;
  quantity: number;
}

/** A product before it has been persisted (no id yet). */
export type ProductDraft = Omit<Product, 'id'>;

/** The editable fields of a product. The quantity is changed separately via plus/minus. */
export type ProductDetails = Omit<ProductDraft, 'quantity'>;
