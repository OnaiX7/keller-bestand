import { BACKUP_FILE_PREFIX } from '../constants/app.constants';

/** e.g. keller-bestand-backup-2026-11-20.json (local date, not UTC) */
export function backupFileName(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${BACKUP_FILE_PREFIX}-${year}-${month}-${day}.json`;
}
