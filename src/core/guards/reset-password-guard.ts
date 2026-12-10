import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router, UrlTree } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthFlowGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const path = route.routeConfig?.path;

    const email = sessionStorage.getItem('emailValue');
    const phone = sessionStorage.getItem('phoneValue');
    const verificationMethod = sessionStorage.getItem('verificationMethodOtp');
    const otpEntered = sessionStorage.getItem('otpEnteredByUser');

    switch (path) {
      case 'otp':
        if (email && verificationMethod) return true;
        return this.router.createUrlTree(['404']);

      case 'mobile-otp':
        if (phone && verificationMethod) return true;
        return this.router.createUrlTree(['404']);

      case 'new-password':
        if ((email || phone) && verificationMethod && otpEntered) return true;
        return this.router.createUrlTree(['404']);

      case 'email-reset-password':
        if ( verificationMethod) return true;
        return this.router.createUrlTree(['404']);

      default:
        return this.router.createUrlTree(['404']);
    }
  }
}
