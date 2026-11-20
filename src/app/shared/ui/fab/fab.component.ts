import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../icon/icon.component';

/** Floating action button placed above the bottom navigation, within thumb reach. */
@Component({
  selector: 'app-fab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, IconComponent],
  template: `
    <a class="fab" [routerLink]="link()" [attr.aria-label]="label()">
      <app-icon name="plus" />
      <span class="fab__text">{{ label() }}</span>
    </a>
  `,
  styles: `
    .fab {
      position: fixed;
      right: max(var(--space-4), var(--safe-right));
      bottom: calc(var(--nav-height) + var(--safe-bottom) + var(--space-4));
      z-index: 20;
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      min-height: var(--touch-size-large);
      padding: 0 var(--space-5) 0 var(--space-4);
      border-radius: var(--radius-pill);
      background: var(--color-primary);
      color: var(--color-on-primary);
      font-weight: 700;
      text-decoration: none;
      box-shadow: var(--shadow-raised);
    }
  `,
})
export class FabComponent {
  readonly link = input.required<string>();
  readonly label = input.required<string>();
}
