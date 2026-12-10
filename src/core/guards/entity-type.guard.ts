// inquiry.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { InquiryStore } from '../state/company-inquiry.store';

export const InquiryGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const inquiryStore = inject(InquiryStore);
  const router = inject(Router);

  const path = route.routeConfig?.path ?? '';

  const entity = inquiryStore.dataOfEntityTypeObject();
  const emailVerified = inquiryStore.emailVerifiedOfCompany();
  const data = inquiryStore.data();


  const hasEntity = entity && Object.keys(entity).length > 0;
  const hasEmailVerified = emailVerified && Object.keys(emailVerified).length > 0;
  const hasData = data && Object.keys(data).length > 0;


  if (path == 'comercial-register-verification') {
    if (!hasEntity) {
      router.navigate(['/home-individual']);
      return false;
    }
  }
    if (path == 'private-sector-company') {
      if (!hasEntity) {
        router.navigate(['/home-individual']);
        return false;
      }
    }
  if (path === 'register-company') {
    if (!hasEntity || !hasEmailVerified || !hasData) {
      router.navigate(['/home-individual']);
      return false;
    }
  }

  return true;
};
