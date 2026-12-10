import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class InformativeCancellationService extends BaseCrudService<any> {
  override serviceName: string = 'InformativeCancellationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.CANCELLATION;
  }
}
