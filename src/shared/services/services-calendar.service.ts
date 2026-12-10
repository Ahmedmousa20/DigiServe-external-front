import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UrlService } from '@core/services/url.service';
import {
  CreateServicesCalendarRequest,
  ServicesCalendarDoc,
} from '@shared/models/Services/services-calendar';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { map, Observable } from 'rxjs';

/**
 * The `Services.ServicesCalender` rows of a request, addressed by request
 * number. A request either has a calendar submission or it has none: the
 * backend refuses a second `create` while rows are still stored, so the
 * "العرض على التقويم" tab deletes before it submits again.
 */
@Injectable({
  providedIn: 'root',
})
export class ServicesCalendarService {
  private http = inject(HttpClient);
  private urlService = inject(UrlService);

  private get baseUrl(): string {
    return this.urlService.URLS.APPLICATION_INBOX_REQUEST;
  }

  /** Stores the calendar documents of a request */
  create(model: CreateServicesCalendarRequest): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/calender`, model, { withCredentials: true });
  }

  /** Documents currently stored against a request */
  getByRequestNumber(requestNumber: string): Observable<ServicesCalendarDoc[]> {
    return this.http
      .get<
        ResponseData<ServicesCalendarDoc[]>
      >(`${this.baseUrl}/${requestNumber}/calender`, { withCredentials: true })
      .pipe(map((response) => response.data ?? []));
  }

  /** Drops the rows of a request together with the files they point at */
  deleteByRequestNumber(requestNumber: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/${requestNumber}/calender`, {
      withCredentials: true,
    });
  }
}
