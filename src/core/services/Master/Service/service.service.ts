import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { userProfile } from '@shared/models/features/Login/Profile';
import { Service, SubServices } from '@shared/models/features/Master/Service/service';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { inject, Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { catchError, map, Observable, of } from 'rxjs';
import { SupportService } from '../SupportService';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { Router } from '@angular/router';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';

@CastResponseContainer({
  $default: {
    model: () => Service,
  },
  $pagination: {
    model: () => PaginatedList<Service>,
    unwrap: 'data',
    shape: { 'list.*': () => Service },
  },
})
@Injectable({
  providedIn: 'root',
})
@Injectable({
  providedIn: 'root',
})
export class ServiceService extends BaseCrudService<Service> {
  override serviceName: string = 'ServiceService';

  router = inject(Router);
  @CastResponse(() => Service)
  ServiceWithItsSubservicesAndEntityType(): Observable<Service> {
    return this.http.get<Service>(
      `${this.getUrlSegment()}/ServiceWithItsSubservicesAndEntityType`,
      {
        withCredentials: true,
      }
    );
  }

  //  @CastResponse(() => Service)
  SupportServiceByEntityTypeId(FkEntityTypeId: number): Observable<any> {
    return this.http
      .get<
        SupportService[]
      >(`${this.getUrlSegment()}/SupportServiceByEntityTypeId?FkEntityTypeId=${FkEntityTypeId}`, { withCredentials: true })
      .pipe(map((response: any) => response.data || []));
  }

  ServiceRoutes(Subservice: SubServices) {
    const routeMap: Record<number, any[]> = {
      [SERVICE_TYPE_ENUM.GATHERING]: ['/gathering-v1'],
      [SERVICE_TYPE_ENUM.WORKSHOP]: ['/workshop-v1'],
      [SERVICE_TYPE_ENUM.INFORMATIVE]: ['/informative'],
      [SERVICE_TYPE_ENUM.INTERNSHIP]: ['/internship-v1'],
      [SERVICE_TYPE_ENUM.LECTURE]: ['/lecture-v1'],
      [SERVICE_TYPE_ENUM.COMMERCIAL]: ['/commercial'],
      [SERVICE_TYPE_ENUM.CONSUMPTIVE]: ['/consumptive'],
      // [SERVICE_TYPE_ENUM.SEMINAR]: ['/seminar'],
      // [SERVICE_TYPE_ENUM.ACCOMPANYING_COMMERCIAL]: ['/accompanying-commercial'],
      // [SERVICE_TYPE_ENUM.ACCOMPANYING_CONSUMPTIVE]: ['/accompanying-consumptive'],
      // [SERVICE_TYPE_ENUM.CONFERENCE]: ['/conference'],
    };
    const target = routeMap[Subservice.id];
    if (target) {
      this.router.navigate(target);
    } else {
      // fallback route
      this.router.navigate(['/']);
    }
  }

  override getUrlSegment(): string {
    return this.urlService.URLS.SERVICE;
  }

  getLookup(): Observable<Service[]> {
    return this.http
      .get<ListResponseData<Service>>(`${this.getUrlSegment()}/lookup`, { withCredentials: true })
      .pipe(
        map(res => res.data ?? []),
        catchError(() => of([]))
      );
  }
}
