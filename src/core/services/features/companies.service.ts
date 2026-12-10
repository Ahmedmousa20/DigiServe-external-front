import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { catchError, map, Observable } from 'rxjs';

/**
 * Companies account endpoints (api/companies) used by the edit flow:
 * - GetByRequestNumber to load an existing company account.
 * - Update keyed by linkedAccountId, body = CompanyModel.
 * (Create/register still goes through CompanyInquiryService -> /linked-accounts.)
 */
@Injectable({
  providedIn: 'root',
})
export class CompaniesService extends BaseCrudService<any> {
  override serviceName: string = 'CompaniesService';
  override getUrlSegment(): string {
    return this.urlService.URLS.COMPANIES;
  }

  getByRequestNumber(requestNumber: string): Observable<any> {
    return this.http
      .get<ResponseData<any>>(this.getUrlSegment() + '/GetByRequestNumber/' + requestNumber, {
        withCredentials: true,
      })
      .pipe(
        // This endpoint double-wraps the payload: { data: { data: <model>, error } }.
        map((response: any) => response?.data?.data ?? response?.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  updateByLinkedAccount(linkedAccountId: number, model: any): Observable<any> {
    return this.http.put<any>(this.getUrlSegment() + '/' + linkedAccountId, model, {
      withCredentials: true,
    });
  }
}
