// informative-date.guard.ts
import { Injectable, inject } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  CanActivate,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { Informative } from '@shared/models/features/exhibition/informative/informative';

@Injectable({ providedIn: 'root' })
export class InformativeStartGuard implements CanActivate {
  private informativeService = inject(InformativeService);
  private router = inject(Router);

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean | UrlTree> {
    // informativeId may be on this route or a parent
    const informativeId =
      route.paramMap.get('informativeId') ??
      route.parent?.paramMap.get('informativeId') ??
      route.parent?.parent?.paramMap.get('informativeId');

    if (!informativeId) {
      // no id → block navigation
      return of(this.router.parseUrl('/'));
    }

    return this.informativeService.getById(+informativeId).pipe(
      map((informative: Informative) => {
        if (!informative.informativeDate.issueDateGregorian || !informative.informativeDate.timeFrom) {
          // missing data → block or allow, your choice
          return this.router.parseUrl('/');
        }

        const issue = new Date(informative.informativeDate.issueDateGregorian as any);
        const time = new Date(informative.informativeDate.timeFrom as any); // your interceptor already turns it into Date

        const eventStart = new Date(
          issue.getFullYear(),
          issue.getMonth(),
          issue.getDate(),
          time.getHours(),
          time.getMinutes(),
          time.getSeconds(),
          0
        );

        // ✅ min allowed = now + 48h
        const minAllowed = new Date();
        minAllowed.setHours(minAllowed.getHours() + 48);

        const isValid = eventStart.getTime() >= minAllowed.getTime();

        if (isValid) {
          return true;
        }

        // ❌ Not allowed → redirect (choose target as you wish)
        return this.router.parseUrl('/'); // e.g. back to list
      }),
      catchError(() => {
        // API error → block navigation
        return of(this.router.parseUrl('/'));
      })
    );
  }
}
