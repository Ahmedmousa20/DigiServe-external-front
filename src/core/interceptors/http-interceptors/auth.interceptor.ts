import { HttpInterceptorFn, HttpRequest, HttpHandlerFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, tap, throwError, timer } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

import { AuthService } from '@core/services/auth/auth.service';
import { AlertService } from '@core/services/shared/alert.service';
import { ConfigService } from '@core/services/config.service';
import { UrlService } from '@core/services/url.service';

// Set by the API whenever it (re)issues the auth cookies (login, token refresh, account switch).
const SESSION_REFRESHED_HEADER = 'X-Session-Refreshed';

export const AuthInterceptor: HttpInterceptorFn = (req: HttpRequest<any>, next: HttpHandlerFn) => {
  const apiBaseUrl = inject(ConfigService).BASE_URL.replace(/\/$/, '');
  // Startup config and translation files must load without resolving auth or translations.
  if (!apiBaseUrl || (req.url !== apiBaseUrl && !req.url.startsWith(`${apiBaseUrl}/`))) {
    return next(req);
  }

  const authService = inject(AuthService);
  const urlService = inject(UrlService);
  const alertService = inject(AlertService);
  const matDialog = inject(MatDialog);
  const router = inject(Router);
  const translateService = inject(TranslateService);

  const isCurrentUserRequest = req.url.endsWith(urlService.URLS.AUTH + '/me');
  const isAuthRequest =
    req.url.includes('login') || req.url.includes('refresh') || req.url.includes('logout');
  // Submitting a new modification request: POST to one of the "<service>-modification" endpoints.
  const isModificationCreate = req.method === 'POST' && /-modification\/?$/i.test(req.url);

  req = req.clone({ withCredentials: true });

  return next(req).pipe(
    tap((event) => {
      if (!(event instanceof HttpResponse)) return;

      // The user-data cookie is HttpOnly, so reload the user from the API when it was re-issued.
      if (!isCurrentUserRequest && event.headers.has(SESSION_REFRESHED_HEADER)) {
        authService.loadUser().subscribe();
      }
    }),

    catchError((error) => {
      // A failed user lookup just means "not signed in" (AuthService.loadUser): no refresh, no alert.
      if (isCurrentUserRequest) return throwError(() => error);

      // ❌ لو ده refresh نفسه وفشل → اعمل logout
      if (error.status === 401 && req.url.includes('refresh')) {
        authService.handleUnauthorized();
        return throwError(() => error);
      }

      // ✅ لو 401 عادي → جرب refresh مرة
      if (error.status === 401 && !isAuthRequest) {
        return authService.refreshToken().pipe(
          switchMap(() => next(req)) // retry original request
        );
      }

      if (error.status === 429) {
        error.messageKey = 'TOO_MANY_REQUESTS';
        authService.notifyError('TOO_MANY_REQUESTS');
        return throwError(() => error);
      }

      if (error.status === 0) {
        authService.notifyError('UNDEFINED_SERVER');
        return throwError(() => error);
      }

      const messageKey =
        error?.error?.error?.messageKey || error?.error?.message || 'SERVER_INTERNAL_ERROR';

      // The request can no longer be updated (status changed server-side): show a blocking
      // dialog, then close any open dialogs and reload so the user sees the fresh state.
      if (messageKey === 'CAN_NOT_UDPATE_RQEUEST') {
        const dialogRef = alertService.showErrorMessage({
          messages: ['COMMON.CAN_NOT_UDPATE_RQEUEST'],
        });
        dialogRef.afterClosed().subscribe(() => {
          matDialog.closeAll();
          timer(100).subscribe(() => window.location.reload());
        });
        return throwError(() => error);
      }
      if (messageKey === 'LINKED_ACCOUNT_NOT_FOUND') {
        const dialogRef = alertService.showErrorMessage({
          messages: ['COMMON.LINKED_ACCOUNT_NOT_FOUND'],
        });
        dialogRef.afterClosed().subscribe(() => {
          matDialog.closeAll();
          timer(100).subscribe(() => window.location.reload());
        });
        return throwError(() => error);
      }
      // The server refused to create a modification request (one is already under study, a
      // cancellation is pending, or the main request can no longer be modified). The wizards
      // swallow save errors, so explain why here and send the user back to My Orders.
      if (isModificationCreate && messageKey.startsWith('Guarantee_Request_')) {
        const modificationKey = `COMMON.${messageKey}_MODIFICATION`;
        const dialogRef = alertService.showErrorMessage({
          messages: [
            translateService.instant(modificationKey) !== modificationKey
              ? modificationKey
              : `COMMON.${messageKey}`,
          ],
        });
        dialogRef.afterClosed().subscribe(() => {
          matDialog.closeAll();
          router.navigate(['/my-orders']);
        });
        return throwError(() => error);
      }
      authService.notifyError(messageKey);

      return throwError(() => error);
    })
  );
};
