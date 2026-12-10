import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
} from '@angular/router';

@Injectable({ providedIn: 'root' })
export class ResolverCheckDataGuard implements CanActivate {

  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {

    const resolvedData = route.data;

    if (!resolvedData) {
      this.redirect();
      return false;
    }

    // نفحص كل Resolver
    const hasValidData = Object.values(resolvedData).some((res: any) => {

      // حالة API Wrapper
      if (res?.data !== undefined) {
        return res.data !== null;
      }

      // حالة عادية
      return res !== null && res !== undefined;
    });

    if (!hasValidData) {
      this.redirect();
      return false;
    }

    return true;
  }

  private redirect() {
    this.router.navigate(['/not-found']);
  }
}
