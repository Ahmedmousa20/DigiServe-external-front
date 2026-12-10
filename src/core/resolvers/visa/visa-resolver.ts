import { inject } from '@angular/core';
import { NavigationEnd, ResolveFn, Router } from '@angular/router';
import { catchError, filter, forkJoin, of } from 'rxjs';

import { Visa } from '@shared/models/features/visa/visa';
import { VisaService } from '@core/services/features/visa/visa-service';
import { ROUTE_NAME_ENUM } from '@core/enums/route-name-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

function getParam(route: any, key: string): string | null {
  while (route) {
    if (route.paramMap?.get) {
      const value = route.paramMap.get(key);
      if (value) {
        return value;
      }
    }
    if (route.params?.[key]) {
      return route.params[key];
    }
    route = route.parent;
  }
  return null;
}

export const VisaResolver: ResolveFn<
  {
    visa: Visa | null;
  } | null
> = (route) => {
  const visaService = inject(VisaService);
  const visaId = getParam(route, 'visaId') || getParam(route, 'updateVisaId');
  const routeName = route?.routeConfig?.data?.['eventType'];
  const isCreate = !getParam(route, 'updateVisaId');
  const fkServiceId = Number(getParam(route, 'fkServiceId'));

  return forkJoin({
    visa:
      visaId && fkServiceId
        ? visaService
            .getVisaByRequestNumber(visaId, fkServiceId, isCreate)
            .pipe(catchError(() => of(null)))
        : of(null),
  }).pipe(catchError(() => of(null)));
};
