import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { ResponseData } from '@shared/models/shared/response/response-data';

import { CastResponse, HasInterception } from 'cast-response';
import { Observable, map, catchError } from 'rxjs';
import { EmployeeCancellationReadModel } from '@shared/models/Services/Cancellation/ReadModels/employee-cancellation-read-model';

@Injectable({
  providedIn: 'root',
})
export class CancellationService extends BaseCrudService<EmployeeCancellationReadModel> {
  serviceName = 'CancellationService';

  override getUrlSegment(): string {
    // make sure you have this in your URLS constants (e.g. '/api/cancellation')
    return this.urlService.URLS.CANCELLATION;
  }

  /**
   * GET /api/cancellation/employee/{serviceId}/{requestNumber}
   */
  @CastResponse()
  @HasInterception
  getEmployeeCancellationRequest(
    serviceId: number,
    requestNumber: string
  ): Observable<EmployeeCancellationReadModel> {
    return this.http
      .get<
        ResponseData<EmployeeCancellationReadModel>
      >(`${this.getUrlSegment()}/employee/${serviceId}/${requestNumber}`, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }
}
