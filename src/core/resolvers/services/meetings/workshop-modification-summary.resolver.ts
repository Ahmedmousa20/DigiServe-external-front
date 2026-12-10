import { ResolveFn } from '@angular/router';
import { inject } from '@angular/core';
import { map } from 'rxjs/operators';

import { WorkshopModificationSummaryService } from '@core/services/services/meetings/workshop-modification-summary.service';
import { WorkshopModificationSummaryReadModel } from '@shared/models/Services/workshops/modification/readModels/workshop-modification-summary-read-model';

export const workshopModificationSummaryResolver: ResolveFn<
  WorkshopModificationSummaryReadModel
> = (route) => {
  const service = inject(WorkshopModificationSummaryService);
  const requestNumber = route.paramMap.get('requestNumber') ?? '';

  return service
    .getSummaryByWorkshopId(requestNumber)
    .pipe(map((data) => Object.assign(new WorkshopModificationSummaryReadModel(), data)));
};
