import { backupFileName } from './backup-file-name';

describe('backupFileName', () => {
  it('uses the local date with zero-padded month and day', () => {
    expect(backupFileName(new Date(2026, 0, 5, 23, 59))).toBe(
      'keller-bestand-backup-2026-01-05.json',
    );
  });
});
