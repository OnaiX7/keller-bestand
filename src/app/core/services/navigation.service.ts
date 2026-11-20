import { Location } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ROUTE_INVENTORY } from '../constants/app.constants';

/** Goes back in history when there is something to go back to, otherwise to a fallback page. */
@Injectable({ providedIn: 'root' })
export class NavigationService {
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  goBack(fallbackUrl: string = ROUTE_INVENTORY): void {
    const hasPreviousPage = this.router.lastSuccessfulNavigation()?.previousNavigation != null;
    if (hasPreviousPage) {
      this.location.back();
    } else {
      void this.router.navigateByUrl(fallbackUrl, { replaceUrl: true });
    }
  }
}
