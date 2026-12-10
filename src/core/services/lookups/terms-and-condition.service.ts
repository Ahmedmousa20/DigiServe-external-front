import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { City } from '@shared/models/features/lookups/city/city';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => TermsAndCondition,
  },
  $pagination: {
    model: () => PaginatedList<TermsAndCondition>,
    unwrap: 'data',
    shape: { 'list.*': () => TermsAndCondition },
  },
})
@Injectable({
  providedIn: 'root',
})
export class 
TermsAndConditionService extends BaseCrudService<TermsAndCondition> {
  override serviceName: string = 'TermsAndConditionService';

  override getUrlSegment(): string {
    return this.urlService.URLS.TERMS_AND_CONDITIONS;
  }
}
