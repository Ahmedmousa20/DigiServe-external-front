import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { PrivacyPolicy } from '@shared/models/features/lookups/privacy/privacy';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => PrivacyPolicy,
  },
  $pagination: {
    model: () => PaginatedList<PrivacyPolicy>,
    unwrap: 'data',
    shape: { 'list.*': () => PrivacyPolicy },
  },
})
@Injectable({
  providedIn: 'root',
})
@Injectable({
  providedIn: 'root',
})
export class PrivacypolicyService extends BaseCrudService<PrivacyPolicy> {
  override serviceName: string = 'PrivacypolicyService';
  override getUrlSegment(): string {
    return this.urlService.URLS.PrivacyPolicy;
  }
}
