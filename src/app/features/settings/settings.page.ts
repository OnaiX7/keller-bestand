import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BackupFile } from '../../core/models/backup.model';
import { InvalidBackupError } from '../../core/errors/invalid-backup.error';
import { BackupService, parseBackup } from '../../core/services/backup.service';
import { ConfirmDialogService } from '../../core/services/confirm-dialog.service';
import { FileExportService } from '../../core/services/file-export.service';
import { ThemeService } from '../../core/services/theme.service';
import { backupFileName } from '../../core/utils/backup-file-name';
import { formatCount } from '../../core/utils/format-count';
import { IconComponent } from '../../shared/ui/icon/icon.component';
import { NoticeComponent } from '../../shared/ui/notice/notice.component';
import { PageHeaderComponent } from '../../shared/ui/page-header/page-header.component';
import { ThemePickerComponent } from './theme-picker.component';

interface Message {
  kind: 'success' | 'error';
  text: string;
}

/** Theme selection plus JSON backup export/import. */
@Component({
  selector: 'app-settings-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, ThemePickerComponent, NoticeComponent, IconComponent],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.scss',
})
export class SettingsPage {
  private readonly backupService = inject(BackupService);
  private readonly fileExport = inject(FileExportService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  protected readonly theme = inject(ThemeService);

  protected readonly busy = signal(false);
  protected readonly message = signal<Message | null>(null);

  protected async exportBackup(): Promise<void> {
    await this.runBackupAction(async () => {
      const json = await this.backupService.exportAsJson();
      await this.fileExport.saveJsonFile(backupFileName(new Date()), json);
      return 'Backup wurde erstellt.';
    }, 'Das Backup konnte nicht erstellt werden.');
  }

  protected async importBackup(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.item(0);
    input.value = ''; // allows picking the same file again later
    if (!file) {
      return;
    }

    await this.runBackupAction(async () => {
      const backup = parseBackup(await file.text());
      const confirmed = await this.confirmDialog.confirm({
        title: 'Bestand überschreiben?',
        message:
          `Alle aktuellen Produkte und Arten werden durch das Backup ersetzt ` +
          `(${describeContent(backup)}). ` +
          `Das kann nicht rückgängig gemacht werden.`,
        confirmLabel: 'Überschreiben',
        destructive: true,
      });
      if (!confirmed) {
        return null;
      }
      await this.backupService.restore(backup);
      return `Backup eingespielt: ${describeContent(backup)}.`;
    }, 'Das Backup konnte nicht eingespielt werden.');
  }

  /** Runs an action, showing its success text or a readable error. `null` means "cancelled". */
  private async runBackupAction(
    action: () => Promise<string | null>,
    fallbackError: string,
  ): Promise<void> {
    this.busy.set(true);
    this.message.set(null);
    try {
      const successText = await action();
      if (successText) {
        this.message.set({ kind: 'success', text: successText });
      }
    } catch (error) {
      const text = error instanceof InvalidBackupError ? error.message : fallbackError;
      this.message.set({ kind: 'error', text });
    } finally {
      this.busy.set(false);
    }
  }
}

function describeContent(backup: BackupFile): string {
  const products = formatCount(backup.products.length, 'Produkt', 'Produkte');
  const categories = formatCount(backup.categories.length, 'Art', 'Arten');
  return `${products}, ${categories}`;
}
