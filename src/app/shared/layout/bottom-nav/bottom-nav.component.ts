import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  ROUTE_CATEGORIES,
  ROUTE_INVENTORY,
  ROUTE_SETTINGS,
} from '../../../core/constants/app.constants';
import { IconComponent, IconName } from '../../ui/icon/icon.component';

interface NavItem {
  label: string;
  route: string;
  icon: IconName;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Bestand', route: ROUTE_INVENTORY, icon: 'box' },
  { label: 'Arten', route: ROUTE_CATEGORIES, icon: 'tag' },
  { label: 'Einstellungen', route: ROUTE_SETTINGS, icon: 'settings' },
];

@Component({
  selector: 'app-bottom-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    <nav class="nav" aria-label="Hauptnavigation">
      @for (item of items; track item.route) {
        <!-- replaceUrl: switching tabs should not fill the back stack -->
        <a
          class="nav__item"
          [routerLink]="item.route"
          [replaceUrl]="true"
          routerLinkActive="nav__item--active"
          ariaCurrentWhenActive="page"
        >
          <app-icon [name]="item.icon" />
          <span>{{ item.label }}</span>
        </a>
      }
    </nav>
  `,
  styleUrl: './bottom-nav.component.scss',
})
export class BottomNavComponent {
  protected readonly items = NAV_ITEMS;
}
