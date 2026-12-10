import { AboutUs } from '@shared/models/features/lookups/about-us/aboutUs';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { AboutUsService } from '@core/services/lookups/about-us.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const aboutUsResolver: ResolveFn<AboutUs[]> = () => {
  const aboutUsService = inject(AboutUsService);
  return aboutUsService.load({ IsActive: true });
};
