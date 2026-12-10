import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { APPLICATION_PROCESS_ENUM } from '@core/enums/application_process_enum';
import { UrlService } from '@core/services/url.service';
import { EnumValue } from '../../shared-models/process/enum-value';


@Injectable({ providedIn: 'root' })
export class EnumService {
  constructor(private http: HttpClient, private urlService: UrlService) {}

  getUrlSegment(): string {
    return this.urlService.URLS.ENUM_VALUE;
  }

  getProcessOptions(): Observable<EnumValue[]> {
    const url = this.getUrlSegment();

    const allowedIds = [
      APPLICATION_PROCESS_ENUM.NEW,
      APPLICATION_PROCESS_ENUM.MODIFICATION_REQUEST,
      APPLICATION_PROCESS_ENUM.CANCELLATION_REQUEST,
    ];

    return this.http.get<any>(url).pipe(
      map((res) =>
        res.data.filter((x: EnumValue) => allowedIds.includes(x.id))
      )
    );
  }
}
