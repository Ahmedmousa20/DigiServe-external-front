import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { TermsAndConditionService } from '@core/services/lookups/terms-and-condition.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const termsAndConditionResolver: ResolveFn<PaginatedList<TermsAndCondition>> = () => {
  const termsAndConditionService = inject(TermsAndConditionService);
  return termsAndConditionService.loadPaginatedSP(new PaginationParams());
};
