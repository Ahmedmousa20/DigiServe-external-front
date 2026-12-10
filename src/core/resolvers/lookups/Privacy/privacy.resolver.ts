import { PrivacyPolicy } from '@shared/models/features/lookups/privacy/privacy';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { PrivacypolicyService } from '@core/services/lookups/Privacy/privacypolicy.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const privacyResolver: ResolveFn<PaginatedList<PrivacyPolicy>> = () => {
  const privacyService = inject(PrivacypolicyService);
  return privacyService.loadPaginatedSP(new PaginationParams());
};
