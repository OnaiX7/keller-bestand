/** Thrown when a category cannot be deleted because products still reference it. */
export class CategoryInUseError extends Error {
  constructor(
    readonly categoryName: string,
    readonly productCount: number,
  ) {
    super(`Category "${categoryName}" is still used by ${productCount} product(s).`);
    this.name = 'CategoryInUseError';
  }
}
