import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UrlService } from '@core/services/url.service';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LookupTypeService {
  private http = inject(HttpClient);
  private urlService = inject(UrlService);

  getAll(): Observable<any[]> {
    return this.http.get<any>(
      this.urlService.URLS.LOOKUP_TYPE_ALL,
      { withCredentials: true }
    ).pipe(map((response: any) => response.data || response));
  }
}