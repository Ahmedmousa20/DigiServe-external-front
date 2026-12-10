import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn } from '@angular/router';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { ApplicationInboxRequestFilter } from '@shared/models/Services/applicantInboxRequest-filter';

import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';

export const ApplicationInboxResolver: ResolveFn<PaginatedList<ApplicantInboxRequest>> = () => {
  const service = inject(ApplicantInboxRequestService);
  const pagination = new PaginationParams();
  const filter = new ApplicationInboxRequestFilter();

  return service.loadMyInboxPaginated(pagination, filter);
};
