import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { map } from 'rxjs';

import { AuthService } from '@core/services/auth/auth.service';

export const guestGuard: any = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService
    .ensureUser$()
    .pipe(map((currentUser) => (currentUser ? router.createUrlTree(['/entity-home']) : true)));
};
