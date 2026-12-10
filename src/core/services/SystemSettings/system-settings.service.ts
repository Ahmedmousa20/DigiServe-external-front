

import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';
import { WorkShopModification } from '@shared/models/features/workshop/Modification/workshopModification';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
export interface ServiceFees {
  id: number;
  new: number;
  modificatonDate: number;
  modificatonLocation: number;
  cancellation: number;
  local: boolean;
  weekDurationInDays: number;
  numberOfWeeks: number;
  fkServiceId: number;
}
@CastResponseContainer({
  $default: {
    model: () => SystemSettings,
  },
  $pagination: {
    model: () => PaginatedList<SystemSettings>,
    unwrap: 'data',
    shape: { 'list.*': () => SystemSettings },
  },
})
@Injectable({
  providedIn: 'root',
})
export class SystemSettingsService extends BaseCrudService<SystemSettings> {
  override serviceName: string = 'SystemSettingsService';
  override getUrlSegment(): string {
    return this.urlService.URLS.SystemSettings;
  }

  getSystemSettingsByTypeId(typeId: any): Observable<SystemSettings[]> {
    return this.http
      .get<ListResponseData<SystemSettings>>(this.getUrlSegment() + '/by-type' + '/' + typeId, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<SystemSettings>) => {
          return of(response.data);
        })
      );
  }

  getServicePriceByServiceId(
    fkServiceId: SERVICE_TYPE_ENUM,
    isLocal: boolean = false
  ): Observable<any> {
    return this.http
      .get<ListResponseData<any>>(
        `${this.urlService.URLS.SERVICE_PRICE}/by-service/${fkServiceId}`,
        {
          params: {
            isLocal: isLocal,
          },
          withCredentials: true,
        }
      )
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
}
