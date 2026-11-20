import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const JSON_MIME_TYPE = 'application/json';

/** Hands a text file to the user: share sheet on Android, regular download in the browser. */
@Injectable({ providedIn: 'root' })
export class FileExportService {
  async saveJsonFile(fileName: string, content: string): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      await this.shareNatively(fileName, content);
    } else {
      this.download(fileName, content);
    }
  }

  private async shareNatively(fileName: string, content: string): Promise<void> {
    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: content,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    try {
      await Share.share({ title: fileName, url: uri, dialogTitle: 'Backup speichern oder teilen' });
    } catch (error) {
      if (!isShareCancellation(error)) {
        throw error;
      }
    }
  }

  private download(fileName: string, content: string): void {
    const url = URL.createObjectURL(new Blob([content], { type: JSON_MIME_TYPE }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
  }
}

/** Closing the share sheet without choosing a target is not an error worth reporting. */
function isShareCancellation(error: unknown): boolean {
  return error instanceof Error && /cancel/i.test(error.message);
}
