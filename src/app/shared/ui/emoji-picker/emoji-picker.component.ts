import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  ElementRef,
  output,
  viewChild,
} from '@angular/core';
import type { Picker } from 'emoji-picker-element';
import type { EmojiClickEvent } from 'emoji-picker-element/shared';

/**
 * Wraps the emoji-picker-element web component. The emoji data ships with the app
 * (see angular.json assets), so the picker works without a network connection.
 */
@Component({
  selector: 'app-emoji-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  template: `
    <emoji-picker
      #picker
      locale="de"
      data-source="emoji-data/de/data.json"
      (emoji-click)="onEmojiClick($event)"
    ></emoji-picker>
  `,
  styles: `
    emoji-picker {
      width: 100%;
      height: 320px;
      --background: var(--color-surface);
      --border-color: var(--color-border);
      --border-size: 1px;
      --input-border-color: var(--color-border);
      --input-font-color: var(--color-text);
      --input-placeholder-color: var(--color-text-muted);
      --category-font-color: var(--color-text-muted);
      --indicator-color: var(--color-primary);
      --button-hover-background: var(--color-surface-alt);
      --button-active-background: var(--color-primary-soft);
      --outline-color: var(--color-focus);
      --emoji-size: 1.9rem;
    }
  `,
})
export class EmojiPickerComponent {
  readonly emojiSelected = output<string>();

  private readonly picker = viewChild.required<ElementRef<Picker>>('picker');

  constructor() {
    afterNextRender(async () => {
      // Loaded on demand: registers the custom element and keeps it out of the main bundle.
      const [, { default: germanLabels }] = await Promise.all([
        import('emoji-picker-element'),
        import('emoji-picker-element/i18n/de'),
      ]);
      this.picker().nativeElement.i18n = germanLabels;
    });
  }

  protected onEmojiClick(event: Event): void {
    const { unicode } = (event as EmojiClickEvent).detail;
    if (unicode) {
      this.emojiSelected.emit(unicode);
    }
  }
}
