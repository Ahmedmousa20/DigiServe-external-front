import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class CancellationService extends BaseCrudService<any> {
  override serviceName: string = 'CancellationService';

  override getUrlSegment(): string {
    return this.urlService.URLS.CANCELLATION;
  }
}
