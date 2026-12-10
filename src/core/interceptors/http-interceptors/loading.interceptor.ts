import { SpinnerService } from '@core/services/shared/spinner.service';
import { HttpContextToken, HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, delay, finalize } from 'rxjs';

// Set on a request's context to keep the global spinner off for background calls (e.g. checks
// that run while the user types). Unlike the header, it is never sent to the server.
export const SKIP_LOADING = new HttpContextToken<boolean>(() => false);

export const loadingInterceptor = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const spinnerService = inject(SpinnerService);

  // Skip loading for certain requests (optional)
  if (
    req.context.get(SKIP_LOADING) ||
    req.url.includes('/skip-loading') ||
    req.headers.has('X-Skip-Loading')
  ) {
    return next(req);
  }

  spinnerService.show();

  return next(req).pipe(
    finalize(() => {
      (delay(500), spinnerService.hide());
    })
  );
};
