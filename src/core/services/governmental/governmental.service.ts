import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { catchError, map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class GovernmentalService extends BaseCrudService<any> {
  override serviceName: string = 'GovernmentalService';
  override getUrlSegment(): string {
    return this.urlService.URLS.GOVERNMENTAL;
  }

  // #region Edit (GetByRequestNumber / Update by linkedAccountId)
  /**
   * Fetch a single governmental account by its LinkedAccount.RequestNumber (request number string).
   */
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

  /**
   * Update an existing governmental account, keyed by linkedAccountId in the route.
   * Request body is the same WriteGovernmentalModel used by Create/Register.
   */
  updateByLinkedAccount(linkedAccountId: number, model: any): Observable<any> {
    return this.http.put<any>(this.getUrlSegment() + '/' + linkedAccountId, model, {
      withCredentials: true,
    });
  }
  // #endregion

  // searchSpeaker(phone: string, ssn: string): Observable<any> {
  //   return this.http
  //     .get<ResponseData<any>>(`${this.getUrlSegment()}/${phone}/${ssn}`, {
  //       withCredentials: true,
  //     })
  //     .pipe(
  //       map((response) => response.data),
  //       catchError((err) => {
  //         throw err;
  //       })
  //     );
  // }
}
