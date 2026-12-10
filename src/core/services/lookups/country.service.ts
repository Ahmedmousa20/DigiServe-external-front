import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UrlService } from '@core/services/url.service';
import { Observable, map } from 'rxjs';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';

@Injectable({
  providedIn: 'root'
})
export class CountryService {
  private http = inject(HttpClient);
  private urlService = inject(UrlService);

  getAll(): Observable<any[]> {
    return this.http.get<ListResponseData<any>>(
      this.urlService.URLS.COUNTRY,
      { withCredentials: true }
    ).pipe(map((response) => response.data));
  }
}
