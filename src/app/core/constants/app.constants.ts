export const APP_NAME = 'Keller Bestand';

export const DATABASE_NAME = 'keller-bestand';

/** Identifies files produced by this app's export, so foreign JSON files can be rejected. */
export const BACKUP_FORMAT = 'keller-bestand-backup';
export const BACKUP_VERSION = 1;
export const BACKUP_FILE_PREFIX = 'keller-bestand-backup';

export const MIN_QUANTITY = 0;
export const MAX_QUANTITY = 9999;
export const QUANTITY_STEP = 1;

export const MAX_PRODUCT_NAME_LENGTH = 80;
export const MAX_PRODUCT_DESCRIPTION_LENGTH = 200;
export const MAX_CATEGORY_NAME_LENGTH = 40;

/** Locale used for sorting so that umlauts and letter case are ordered naturally. */
export const SORT_LOCALE = 'de';

export const FALLBACK_CATEGORY_EMOJI = '📦';
export const FALLBACK_CATEGORY_NAME = 'Ohne Art';

export const THEME_STORAGE_KEY = 'keller-bestand.theme';
export const SEEDED_META_KEY = 'defaultCategoriesSeeded';

export const ROUTE_INVENTORY = '/inventory';
export const ROUTE_CATEGORIES = '/categories';
export const ROUTE_SETTINGS = '/settings';
