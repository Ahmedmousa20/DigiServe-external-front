import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { map } from 'rxjs';

import { AuthService } from '@core/services/auth/auth.service';

import { ROLES_ENUM } from '@core/enums/roles-enum';

export const authGuard: any = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredPrivilege = route.data?.['privilegeId'];

  return authService.ensureUser$().pipe(
    map((currentUser) => {
      // 🚫 Not signed in / session expired
      if (!currentUser) {
        return router.createUrlTree(['/login']);
      }

      // 🔐 Privilege check
      if (requiredPrivilege && !authService.hasPrivilege(requiredPrivilege)) {
        return router.createUrlTree(['/401']);
      }

      // 🔐 Role check (مثال applicant)
      if (!authService.hasRoleId(ROLES_ENUM.APPLICANT)) {
        return router.createUrlTree(['/401']);
      }

      return true;
    })
  );
};
