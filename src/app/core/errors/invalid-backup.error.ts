/** Thrown when an imported file is not a valid backup of this app. */
export class InvalidBackupError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = 'InvalidBackupError';
  }
}
