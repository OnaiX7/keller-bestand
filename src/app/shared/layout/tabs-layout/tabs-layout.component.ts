import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';

/** Frame for the three main tabs: page content plus the bottom navigation. */
@Component({
  selector: 'app-tabs-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, BottomNavComponent],
  template: `
    <router-outlet />
    <app-bottom-nav />
  `,
})
export class TabsLayoutComponent {}
