import { TestBed } from '@angular/core/testing';
import { ConfirmDialogService, ConfirmOptions } from './confirm-dialog.service';

const OPTIONS: ConfirmOptions = { title: 'Löschen?', message: 'Sicher?', confirmLabel: 'Löschen' };

describe('ConfirmDialogService', () => {
  let service: ConfirmDialogService;

  beforeEach(() => {
    service = TestBed.inject(ConfirmDialogService);
  });

  it('is closed initially', () => {
    expect(service.isOpen()).toBe(false);
  });

  it('resolves true when accepted', async () => {
    const result = service.confirm(OPTIONS);
    expect(service.isOpen()).toBe(true);

    service.accept();

    expect(await result).toBe(true);
    expect(service.isOpen()).toBe(false);
  });

  it('resolves false when dismissed', async () => {
    const result = service.confirm(OPTIONS);

    service.dismiss();

    expect(await result).toBe(false);
  });

  it('cancels a pending confirmation when a new one is requested', async () => {
    const first = service.confirm(OPTIONS);
    const second = service.confirm({ ...OPTIONS, title: 'Zweite' });

    expect(await first).toBe(false);
    expect(service.options()?.title).toBe('Zweite');
    service.accept();
    expect(await second).toBe(true);
  });
});
