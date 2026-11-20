export interface Category {
  id: number;
  name: string;
  emoji: string;
}

/** A category before it has been persisted (no id yet). */
export type CategoryDraft = Omit<Category, 'id'>;
