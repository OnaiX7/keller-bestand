import { Category } from './category.model';
import { Product } from './product.model';

export interface BackupFile {
  format: string;
  version: number;
  exportedAt: string;
  categories: Category[];
  products: Product[];
}
