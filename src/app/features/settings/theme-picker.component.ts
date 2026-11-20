import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Theme, ThemeId } from '../../core/models/theme.model';
import { IconComponent } from '../../shared/ui/icon/icon.component';

/** Lets the user pick a theme. Each option previews itself by scoping the theme's CSS variables. */
@Component({
  selector: 'app-theme-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  template: `
    <div class="themes" role="radiogroup" aria-label="Design">
      @for (theme of themes(); track theme.id) {
        <button
          type="button"
          class="theme"
          role="radio"
          [attr.data-theme]="theme.id"
          [attr.aria-checked]="theme.id === selectedId()"
          (click)="selected.emit(theme.id)"
        >
          <span class="theme__swatch" aria-hidden="true">
            @if (theme.id === selectedId()) {
              <app-icon name="check" />
            }
          </span>
          <span class="theme__label">{{ theme.label }}</span>
        </button>
      }
    </div>
  `,
  styles: `
    .themes {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: var(--space-3);
    }

    .theme {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      min-height: var(--touch-size-large);
      padding: var(--space-2) var(--space-3);
      border: 2px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      color: var(--color-text);
      text-align: left;

      &[aria-checked='true'] {
        border-color: var(--color-primary);
      }
    }

    .theme__swatch {
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: var(--radius-pill);
      background: var(--color-primary);
      color: var(--color-on-primary);
    }

    .theme__label {
      font-weight: 600;
    }
  `,
})
export class ThemePickerComponent {
  readonly themes = input.required<readonly Theme[]>();
  readonly selectedId = input.required<ThemeId>();
  readonly selected = output<ThemeId>();
}
